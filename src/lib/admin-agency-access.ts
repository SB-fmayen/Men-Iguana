import { AGENCY_LIST, DEFAULT_AGENCY_ID, isAgencyId, type AgencyId } from '@/lib/agencies';

export interface AgencyAdminAssignment {
  email: string;
  agencyIds: AgencyId[];
}

export function normalizeAdminEmail(email: string) {
  return email.trim().toLowerCase();
}

export function getAssignedAgencyIds(assignments: AgencyAdminAssignment[] = [], email: string) {
  const normalizedEmail = normalizeAdminEmail(email);
  return [...new Set(assignments
    .filter((assignment) => normalizeAdminEmail(assignment.email) === normalizedEmail)
    .flatMap((assignment) => assignment.agencyIds)
    .filter(isAgencyId))];
}

export function getAllowedAgencyIds(isSuperAdmin: boolean, assignments: AgencyAdminAssignment[] = [], email: string) {
  return isSuperAdmin
    ? AGENCY_LIST.map((agency) => agency.id)
    : getAssignedAgencyIds(assignments, email);
}

export function isAdminAgencyAllowed(allowedAgencyIds: AgencyId[], requestedAgency: unknown): requestedAgency is AgencyId {
  return isAgencyId(requestedAgency) && allowedAgencyIds.includes(requestedAgency);
}

export function resolveAdminAgency(allowedAgencyIds: AgencyId[], requestedAgency?: string): AgencyId | null {
  if (isAdminAgencyAllowed(allowedAgencyIds, requestedAgency)) return requestedAgency;
  if (allowedAgencyIds.includes(DEFAULT_AGENCY_ID)) return DEFAULT_AGENCY_ID;
  return allowedAgencyIds[0] ?? null;
}

export function updateAgencyAssignment(assignments: AgencyAdminAssignment[] = [], email: string, agencyId: AgencyId, add: boolean) {
  const normalizedEmail = normalizeAdminEmail(email);
  const existing = getAssignedAgencyIds(assignments, email);
  const agencyIds = add ? [...new Set([...existing, agencyId])] : existing.filter((id) => id !== agencyId);
  const remaining = assignments.filter((assignment) => normalizeAdminEmail(assignment.email) !== normalizedEmail);
  return agencyIds.length ? [...remaining, { email: normalizedEmail, agencyIds }] : remaining;
}
