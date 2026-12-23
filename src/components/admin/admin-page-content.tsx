'use client';

import { useEffect, useState } from 'react';
import { AdminMenuViewer } from '@/components/admin/admin-menu-viewer';
import { AdminLogoutButton } from '@/components/admin/admin-logout-button';
import { AdminManagers } from '@/components/admin/admin-managers';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MapPin, Store } from 'lucide-react';
import { useAgency } from '@/components/agency/agency-context';
import { AGENCY_LIST, getAgencyMenuData, type AgencyId } from '@/lib/agencies';

export function AdminPageContent({ email, isSuperAdmin, allowedAgencyIds }: { email: string; isSuperAdmin: boolean; allowedAgencyIds: AgencyId[] }) {
  const { agencyId, setAgencyId, agency } = useAgency();
  const [viewingAgency, setViewingAgency] = useState(false);
  const canSwitchAgency = allowedAgencyIds.length > 1;
  const selectionKey = `menu-iguana-admin-agency-${email}`;

  useEffect(() => {
    setViewingAgency(window.sessionStorage.getItem(selectionKey) === agencyId);
  }, [agencyId, selectionKey]);

  const openAgency = (id: typeof agencyId) => {
    window.sessionStorage.setItem(selectionKey, id);
    setViewingAgency(true);
    setAgencyId(id);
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
      {canSwitchAgency && !viewingAgency ? (
        <section className="mx-auto max-w-5xl space-y-4">
          <div>
            <h2 className="text-2xl font-bold">Agencias</h2>
            <p className="text-sm text-muted-foreground">Elige una agencia para administrar sus categorías y productos.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {AGENCY_LIST.filter((branch) => allowedAgencyIds.includes(branch.id)).map((branch) => {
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
          <div className="mx-auto flex max-w-5xl items-center justify-between rounded-lg border bg-white p-3">
              <p className="font-semibold">Administrando: {agency.name}</p>
              {canSwitchAgency && <Button variant="outline" onClick={() => {
                window.sessionStorage.removeItem(selectionKey);
                setViewingAgency(false);
              }}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Ver agencias
              </Button>}
            </div>
          <section className="mx-auto max-w-5xl">
            <AdminMenuViewer />
          </section>
          {isSuperAdmin && <AdminManagers currentEmail={email} />}
        </>
      )}
    </div>
  );
}
