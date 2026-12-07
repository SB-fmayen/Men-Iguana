import { redirect } from 'next/navigation';
import { getCurrentAdminSession, isSuperAdminUid } from '@/lib/admin-auth';
import { AdminPageContent } from '@/components/admin/admin-page-content';

export default async function AdminPage() {
  const session = await getCurrentAdminSession();

  if (!session) {
    redirect('/admin/login');
  }

  const isSuperAdmin = await isSuperAdminUid(session.uid);

  return (
    <main className="container mx-auto px-4 py-10">
      <AdminPageContent email={session.email ?? ''} isSuperAdmin={isSuperAdmin} />
    </main>
  );
}
