import { redirect } from 'next/navigation';
import { getAdminAccess } from '@/lib/admin-auth';
import { AdminPageContent } from '@/components/admin/admin-page-content';

export default async function AdminPage() {
  const access = await getAdminAccess();

  if (!access) {
    redirect('/admin/login');
  }

  return (
    <main className="container mx-auto px-4 py-10">
      <AdminPageContent email={access.session.email ?? ''} isSuperAdmin={access.isSuperAdmin} allowedAgencyIds={access.allowedAgencyIds} />
    </main>
  );
}
