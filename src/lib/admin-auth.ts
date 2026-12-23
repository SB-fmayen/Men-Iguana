import { cookies, headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { DecodedIdToken } from 'firebase-admin/auth';
import { FieldValue } from 'firebase-admin/firestore';
import { ADMIN_SESSION_COOKIE, ADMIN_SESSION_MAX_AGE, SUPER_ADMIN_EMAIL } from '@/lib/admin-constants';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { ADMIN_AGENCY_COOKIE_KEY, ADMIN_AGENCY_HEADER, DEFAULT_AGENCY_ID, isAgencyId, type AgencyId } from '@/lib/agencies';
import { getAllowedAgencyIds, getAssignedAgencyIds, isAdminAgencyAllowed, normalizeAdminEmail, resolveAdminAgency, updateAgencyAssignment, type AgencyAdminAssignment } from '@/lib/admin-agency-access';

interface AdminConfig {
  ownerUid: string;
  ownerEmail: string;
  additionalAdminUids?: string[];
  additionalAdminEmails?: string[];
  agencyAdmins?: AgencyAdminAssignment[];
  createdAt?: FirebaseFirestore.FieldValue;
  updatedAt?: FirebaseFirestore.FieldValue;
}

async function setAdminClaim(uid: string, isAdmin: boolean) {
  const user = await adminAuth.getUser(uid);
  const currentClaims = user.customClaims ?? {};

  if (isAdmin) {
    if (currentClaims.admin === true) {
      return;
    }

    await adminAuth.setCustomUserClaims(uid, {
      ...currentClaims,
      admin: true,
    });
    return;
  }

  if (currentClaims.admin !== true) {
    return;
  }

  const { admin: _admin, ...restClaims } = currentClaims;
  await adminAuth.setCustomUserClaims(uid, restClaims);
}

export async function getAdminConfig() {
  const docRef = adminDb.collection('system').doc('admin');
  const snapshot = await docRef.get();

  if (!snapshot.exists) {
    return null;
  }

  return snapshot.data() as AdminConfig;
}

function isSuperAdmin(config: AdminConfig, uid: string) {
  return config.ownerUid === uid && normalizeAdminEmail(config.ownerEmail ?? '') === SUPER_ADMIN_EMAIL;
}

export async function getAdminAccess() {
  const session = await getCurrentAdminSession();
  if (!session) return null;

  const config = await getAdminConfig();
  if (!config) return null;

  const superAdmin = isSuperAdmin(config, session.uid);
  const allowedAgencyIds = getAllowedAgencyIds(superAdmin, config.agencyAdmins, session.email ?? '');
  const cookieStore = await cookies();
  const agencyId = resolveAdminAgency(allowedAgencyIds, cookieStore.get(ADMIN_AGENCY_COOKIE_KEY)?.value);
  return { session, isSuperAdmin: superAdmin, allowedAgencyIds, agencyId };
}

class AdminAgencyAccessError extends Error {}

export function getAdminAgencyErrorResponse(error: unknown) {
  return error instanceof AdminAgencyAccessError
    ? NextResponse.json({ error: error.message }, { status: 403 })
    : null;
}

export async function getAdminAgencyId(): Promise<AgencyId> {
  const access = await getAdminAccess();
  if (!access?.agencyId) throw new AdminAgencyAccessError('No tienes acceso a ninguna agencia.');

  const requestedAgency = (await headers()).get(ADMIN_AGENCY_HEADER);
  if (requestedAgency !== null) {
    if (!isAdminAgencyAllowed(access.allowedAgencyIds, requestedAgency)) {
      throw new AdminAgencyAccessError('No autorizado para esta agencia.');
    }
    return requestedAgency;
  }
  return access.agencyId;
}

export async function getAdminAgencyCollections() {
  const agencyId = await getAdminAgencyId();
  const root = agencyId === DEFAULT_AGENCY_ID ? '' : `agencies/${agencyId}/`;
  return {
    agencyId,
    categories: adminDb.collection(`${root}categories`),
    menuItems: adminDb.collection(`${root}menu_items`),
    deletedMenuItems: adminDb.collection(`${root}deleted_menu_items`),
    parentMenuTitles: adminDb.collection(`${root}parent_menu_titles`),
  };
}

export async function ensureSingleAdmin(uid: string, email: string) {
  const docRef = adminDb.collection('system').doc('admin');
  const normalizedEmail = email.trim().toLowerCase();
  let allowed = false;
  let created = false;

  await adminDb.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(docRef);

    if (!snapshot.exists) {
      if (normalizedEmail !== SUPER_ADMIN_EMAIL) return;
      transaction.set(docRef, {
        ownerUid: uid,
        ownerEmail: SUPER_ADMIN_EMAIL,
        additionalAdminUids: [],
        additionalAdminEmails: [],
        agencyAdmins: [],
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      allowed = true;
      created = true;
      return;
    }

    const data = snapshot.data() as AdminConfig;
    const additionalUids = data.additionalAdminUids ?? [];
    const additionalEmails = data.additionalAdminEmails ?? [];

    if (normalizedEmail === SUPER_ADMIN_EMAIL) {
      allowed = true;
      if (data.ownerUid !== uid || data.ownerEmail?.trim().toLowerCase() !== SUPER_ADMIN_EMAIL) {
        const nextAdditionalUids = [...additionalUids];
        const nextAdditionalEmails = [...additionalEmails];
        if (data.ownerUid && data.ownerUid !== uid && !nextAdditionalUids.includes(data.ownerUid)) {
          nextAdditionalUids.push(data.ownerUid);
          nextAdditionalEmails.push(data.ownerEmail ?? '');
        }
        const newOwnerIndex = nextAdditionalUids.indexOf(uid);
        if (newOwnerIndex !== -1) {
          nextAdditionalUids.splice(newOwnerIndex, 1);
          nextAdditionalEmails.splice(newOwnerIndex, 1);
        }
        transaction.update(docRef, {
          ownerUid: uid,
          ownerEmail: SUPER_ADMIN_EMAIL,
          additionalAdminUids: nextAdditionalUids,
          additionalAdminEmails: nextAdditionalEmails,
          updatedAt: FieldValue.serverTimestamp(),
        });
      }
      return;
    }

    allowed = additionalUids.includes(uid) || getAssignedAgencyIds(data.agencyAdmins, normalizedEmail).length > 0;
  });

  if (!allowed) {
    return { allowed: false, created: false };
  }

  // Agency administrators use the authenticated API; only the owner needs the legacy global claim.
  await setAdminClaim(uid, normalizedEmail === SUPER_ADMIN_EMAIL);
  return { allowed: true, created };
}

export async function getAllAdmins(agencyId: AgencyId) {
  const config = await getAdminConfig();
  if (!config) return null;

  const assignments = config.agencyAdmins ?? [];
  const legacyUids = config.additionalAdminUids ?? [];
  const legacyEmails: string[] = [];
  // Resolve legacy records by UID because the old parallel arrays could become misaligned.
  for (let index = 0; index < legacyUids.length; index += 100) {
    const result = await adminAuth.getUsers(legacyUids.slice(index, index + 100).map((uid) => ({ uid })));
    legacyEmails.push(...result.users.flatMap((user) => user.email ? [normalizeAdminEmail(user.email)] : []));
  }

  return {
    owner: { uid: config.ownerUid, email: config.ownerEmail },
    additional: assignments
      .filter((assignment) => assignment.agencyIds.includes(agencyId))
      .map((assignment) => ({ email: assignment.email })),
    unassigned: [...new Set(legacyEmails)]
      .filter((email) => email !== SUPER_ADMIN_EMAIL && getAssignedAgencyIds(assignments, email).length === 0)
      .map((email) => ({ email })),
  };
}

export async function addAdditionalAdmin(currentUid: string, newAdminEmail: string, agencyId: AgencyId) {
  const email = normalizeAdminEmail(newAdminEmail);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Debes enviar un correo válido.');
  if (email === SUPER_ADMIN_EMAIL) throw new Error('El administrador principal ya tiene acceso a todas las agencias.');
  if (!isAgencyId(agencyId)) throw new Error('Agencia inválida.');

  const docRef = adminDb.collection('system').doc('admin');
  return adminDb.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(docRef);
    const data = snapshot.data() as AdminConfig | undefined;
    if (!data || !isSuperAdmin(data, currentUid)) {
      throw new Error('Solo el administrador principal puede agregar administradores.');
    }

    const alreadyAssigned = getAssignedAgencyIds(data.agencyAdmins, email).includes(agencyId);
    if (!alreadyAssigned) {
      transaction.update(docRef, {
        agencyAdmins: updateAgencyAssignment(data.agencyAdmins, email, agencyId, true),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }
    return { added: !alreadyAssigned, email, agencyId };
  });
}

export async function removeAdditionalAdmin(currentUid: string, targetEmail: string, agencyId: AgencyId) {
  const email = normalizeAdminEmail(targetEmail);
  if (!email || !isAgencyId(agencyId)) throw new Error('Administrador o agencia inválidos.');

  // Remove the corresponding legacy UID after its final agency is revoked, if one exists.
  const legacyUser = await adminAuth.getUserByEmail(email).catch((error) => {
    if (error.code === 'auth/user-not-found') return null;
    throw error;
  });
  const docRef = adminDb.collection('system').doc('admin');
  return adminDb.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(docRef);
    const data = snapshot.data() as AdminConfig | undefined;
    if (!data || !isSuperAdmin(data, currentUid)) {
      throw new Error('Solo el administrador principal puede eliminar administradores.');
    }
    if (email === SUPER_ADMIN_EMAIL) throw new Error('No puedes eliminar al administrador principal.');

    if (!getAssignedAgencyIds(data.agencyAdmins, email).includes(agencyId)) {
      return { removed: false, email, agencyId };
    }

    const agencyAdmins = updateAgencyAssignment(data.agencyAdmins, email, agencyId, false);
    const legacyUids = data.additionalAdminUids ?? [];
    const legacyEmails = data.additionalAdminEmails ?? [];
    const removeLegacy = getAssignedAgencyIds(agencyAdmins, email).length === 0;
    transaction.update(docRef, {
      agencyAdmins,
      additionalAdminUids: removeLegacy ? legacyUids.filter((uid) => uid !== legacyUser?.uid) : legacyUids,
      additionalAdminEmails: removeLegacy ? legacyEmails.filter((entry) => normalizeAdminEmail(entry) !== email) : legacyEmails,
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { removed: true, email, agencyId };
  });
}

export async function transferAdminOwnership(currentOwnerUid: string, newOwnerEmail: string) {
  const normalizedEmail = newOwnerEmail.trim().toLowerCase();

  if (!normalizedEmail) {
    throw new Error('Debes enviar un correo válido.');
  }

  const newOwner = await adminAuth.getUserByEmail(normalizedEmail);
  const newOwnerResolvedEmail = newOwner.email ?? normalizedEmail;

  if (newOwner.uid === currentOwnerUid) {
    return {
      changed: false,
      newOwnerEmail: newOwnerResolvedEmail,
    };
  }

  const docRef = adminDb.collection('system').doc('admin');

  await adminDb.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(docRef);

    if (!snapshot.exists) {
      throw new Error('No existe administrador configurado.');
    }

    const data = snapshot.data() as AdminConfig;

    if (data.ownerUid !== currentOwnerUid) {
      throw new Error('Solo el administrador actual puede transferir la cuenta.');
    }

    transaction.update(docRef, {
      ownerUid: newOwner.uid,
      ownerEmail: newOwnerResolvedEmail,
      updatedAt: FieldValue.serverTimestamp(),
    });
  });

  await Promise.all([
    setAdminClaim(currentOwnerUid, false),
    setAdminClaim(newOwner.uid, true),
  ]);

  return {
    changed: true,
    newOwnerEmail: newOwnerResolvedEmail,
  };
}

export async function releaseAdminOwnership(currentOwnerUid: string) {
  const docRef = adminDb.collection('system').doc('admin');

  await adminDb.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(docRef);

    if (!snapshot.exists) {
      return;
    }

    const data = snapshot.data() as AdminConfig;
    if (data.ownerUid !== currentOwnerUid) {
      throw new Error('Solo el administrador actual puede liberar la cuenta.');
    }

    transaction.delete(docRef);
  });

  await setAdminClaim(currentOwnerUid, false);
}

export async function createAdminSessionCookie(idToken: string) {
  return adminAuth.createSessionCookie(idToken, {
    expiresIn: ADMIN_SESSION_MAX_AGE * 1000,
  });
}

export async function verifyAdminSessionCookie(sessionCookie: string) {
  return adminAuth.verifySessionCookie(sessionCookie, true);
}

export async function getCurrentAdminSession(): Promise<DecodedIdToken | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (!sessionCookie) {
    return null;
  }

  try {
    const decoded = await verifyAdminSessionCookie(sessionCookie);
    const config = await getAdminConfig();

    if (!config || config.ownerEmail?.trim().toLowerCase() !== SUPER_ADMIN_EMAIL) {
      return null;
    }

    const additionalUids = config.additionalAdminUids ?? [];
    const isAllowed = decoded.email_verified === true && (
      isSuperAdmin(config, decoded.uid) || additionalUids.includes(decoded.uid) ||
      getAssignedAgencyIds(config.agencyAdmins, decoded.email ?? '').length > 0
    );

    if (!isAllowed) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}
