import { NextResponse } from 'next/server';
import { getCurrentAdminSession, getAdminAgencyCollections, getAdminAgencyErrorResponse } from '@/lib/admin-auth';

export async function GET() {
  try {
    const session = await getCurrentAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { parentMenuTitles } = await getAdminAgencyCollections();
    const snapshot = await parentMenuTitles.get();
    const titles: Record<string, string> = {};

    snapshot.docs.forEach((doc) => {
      const data = doc.data() as { title?: string };
      if (data.title && data.title.trim()) {
        titles[doc.id] = data.title.trim();
      }
    });

    return NextResponse.json({ ok: true, titles });
  } catch (error) {
    const accessError = getAdminAgencyErrorResponse(error);
    if (accessError) return accessError;
    console.error('Error loading parent menu titles:', error);
    return NextResponse.json({ error: 'Error al cargar títulos' }, { status: 500 });
  }
}
