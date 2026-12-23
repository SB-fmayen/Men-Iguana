import { redirect } from 'next/navigation';
import { getAdminAccess } from '@/lib/admin-auth';
import { AdminAgencyProvider } from '@/components/agency/agency-context';
import { AdminLogoutButton } from '@/components/admin/admin-logout-button';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const access = await getAdminAccess();
  if (!access) redirect('/admin/login');

  if (!access.agencyId) {
    return (
      <main className="container mx-auto px-4 py-10">
        <section className="mx-auto max-w-5xl space-y-4 rounded-xl border p-6">
          <h1 className="text-2xl font-bold">Panel de administrador</h1>
          <p>Sesión iniciada como <strong>{access.session.email}</strong>.</p>
          <p>Tu cuenta aún no tiene una agencia asignada. Solicita al administrador principal que te asigne la agencia correspondiente.</p>
          <AdminLogoutButton />
        </section>
      </main>
    );
  }

  return (
    <AdminAgencyProvider key={access.session.uid} initialAgencyId={access.agencyId} allowedAgencyIds={access.allowedAgencyIds}>
      {children}
    </AdminAgencyProvider>
  );
}
