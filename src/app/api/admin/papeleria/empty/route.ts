import { NextResponse } from 'next/server';
import { getCurrentAdminSession, getAdminAgencyCollections, getAdminAgencyErrorResponse } from '@/lib/admin-auth';

export async function POST() {
  try {
    const session = await getCurrentAdminSession();
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { deletedMenuItems } = await getAdminAgencyCollections();
    let deletedCount = 0;
    while (true) {
      const snapshot = await deletedMenuItems.limit(400).get();
      if (snapshot.empty) break;
      const batch = deletedMenuItems.firestore.batch();
      snapshot.docs.forEach((document) => batch.delete(deletedMenuItems.doc(document.id)));
      await batch.commit();
      deletedCount += snapshot.size;
      if (snapshot.size < 400) break;
    }

    return NextResponse.json({ ok: true, deletedCount });
  } catch (error) {
    const accessError = getAdminAgencyErrorResponse(error);
    if (accessError) return accessError;
    console.error('Error emptying paper bin:', error);
    return NextResponse.json({ error: 'Error al vaciar la papelería' }, { status: 500 });
  }
}
