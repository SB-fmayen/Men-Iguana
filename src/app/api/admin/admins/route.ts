import { NextRequest, NextResponse } from 'next/server';
import { addAdditionalAdmin, getAdminAccess, getAdminAgencyId, getAllAdmins, removeAdditionalAdmin, getAdminAgencyErrorResponse } from '@/lib/admin-auth';

export async function GET() {
  try {
    const access = await getAdminAccess();
    if (!access) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    if (!access.isSuperAdmin) return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    const admins = await getAllAdmins(await getAdminAgencyId());

    return NextResponse.json({ ok: true, admins });
  } catch (error) {
    const accessError = getAdminAgencyErrorResponse(error);
    if (accessError) return accessError;
    console.error('Error getting admins:', error);
    return NextResponse.json({ error: 'Error al cargar administradores' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const access = await getAdminAccess();
    if (!access) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!access.isSuperAdmin) {
      return NextResponse.json({ error: 'Solo el admin principal puede agregar administradores' }, { status: 403 });
    }

    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim();

    if (!email) {
      return NextResponse.json({ error: 'Debes enviar el correo del administrador' }, { status: 400 });
    }

    const result = await addAdditionalAdmin(access.session.uid, email, await getAdminAgencyId());

    return NextResponse.json({
      ok: true,
      added: result.added,
      email: result.email,
      agencyId: result.agencyId,
    });
  } catch (error) {
    const accessError = getAdminAgencyErrorResponse(error);
    if (accessError) return accessError;
    const message = error instanceof Error ? error.message : 'Error al agregar administrador';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const access = await getAdminAccess();
    if (!access) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    if (!access.isSuperAdmin) {
      return NextResponse.json({ error: 'Solo el admin principal puede eliminar administradores' }, { status: 403 });
    }

    const body = (await request.json()) as { email?: string };
    const email = body.email?.trim();

    if (!email) {
      return NextResponse.json({ error: 'Debes enviar el correo del administrador' }, { status: 400 });
    }

    const result = await removeAdditionalAdmin(access.session.uid, email, await getAdminAgencyId());

    return NextResponse.json({
      ok: true,
      removed: result.removed,
      email: result.email,
      agencyId: result.agencyId,
    });
  } catch (error) {
    const accessError = getAdminAgencyErrorResponse(error);
    if (accessError) return accessError;
    const message = error instanceof Error ? error.message : 'Error al eliminar administrador';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
