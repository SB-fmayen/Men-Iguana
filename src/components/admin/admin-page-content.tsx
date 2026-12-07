'use client';

import { useEffect, useState } from 'react';
import { AdminMenuViewer } from '@/components/admin/admin-menu-viewer';
import { AdminLogoutButton } from '@/components/admin/admin-logout-button';
import { AdminManagers } from '@/components/admin/admin-managers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MapPin, Store } from 'lucide-react';
import { useAgency } from '@/components/agency/agency-context';
import { AGENCIES, getAgencyMenuData } from '@/lib/agencies';

export function AdminPageContent({ email, isSuperAdmin }: { email: string; isSuperAdmin: boolean }) {
  const { agencyId, setAgencyId, agency, isAgencyReady } = useAgency();
  const [viewingAgency, setViewingAgency] = useState(false);

  useEffect(() => {
    if (!isSuperAdmin) setAgencyId(AGENCIES.amatitlan.id);
    else if (isAgencyReady) {
      setViewingAgency(window.sessionStorage.getItem('menu-iguana-admin-agency') === agencyId);
    }
  }, [isSuperAdmin, isAgencyReady, agencyId, setAgencyId]);

  const openAgency = (id: typeof agencyId) => {
    setAgencyId(id);
    window.sessionStorage.setItem('menu-iguana-admin-agency', id);
    setViewingAgency(true);
  };

  return (
    <div className="space-y-8">
      <section className="mx-auto max-w-5xl space-y-4 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
        <h1 className="text-2xl font-bold">Panel de administrador</h1>
        <p className="text-sm text-muted-foreground">
          Sesión iniciada como <strong>{email}</strong>.
        </p>
        <AdminLogoutButton />
      </section>
      {isSuperAdmin && !viewingAgency ? (
        <section className="mx-auto max-w-5xl space-y-4">
          <div>
            <h2 className="text-2xl font-bold">Agencias</h2>
            <p className="text-sm text-muted-foreground">Elige una agencia para administrar sus categorías y productos.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {[AGENCIES.amatitlan, AGENCIES.sanVicente].map((branch) => {
              const menu = getAgencyMenuData(branch.id);
              const productCount = menu.reduce((count, category) => count + category.items.length, 0);
              return (
                <Card key={branch.id} className="border-2 border-black shadow-[6px_6px_0_#000]">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-xl">
                      <Store className="h-5 w-5 text-orange-600" /> {branch.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-5 text-sm text-muted-foreground">
                      <span>{menu.length} categorías</span>
                      <span>{productCount} productos</span>
                    </div>
                    <Button onClick={() => openAgency(branch.id)} className="w-full bg-orange-600 font-bold hover:bg-orange-700">
                      <MapPin className="mr-2 h-4 w-4" /> Abrir menú de {branch.name}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      ) : (
        <>
          {isSuperAdmin && (
            <div className="mx-auto flex max-w-5xl items-center justify-between rounded-lg border bg-white p-3">
              <p className="font-semibold">Administrando: {agency.name}</p>
              <Button variant="outline" onClick={() => {
                window.sessionStorage.removeItem('menu-iguana-admin-agency');
                setViewingAgency(false);
              }}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Ver agencias
              </Button>
            </div>
          )}
          <section className="mx-auto max-w-5xl">
            <AdminMenuViewer />
          </section>
          {isSuperAdmin && <AdminManagers currentEmail={email} />}
        </>
      )}
    </div>
  );
}
