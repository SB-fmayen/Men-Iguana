'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAdminFetch, useAgency } from '@/components/agency/agency-context';

interface AdminRecord {
  email: string;
}

interface AdminsPayload {
  owner: AdminRecord;
  additional: AdminRecord[];
  unassigned: AdminRecord[];
}

export function AdminManagers({ currentEmail }: { currentEmail: string }) {
  const { agency } = useAgency();
  const adminFetch = useAdminFetch();
  const [admins, setAdmins] = useState<AdminsPayload | null>(null);
  const [newEmail, setNewEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [removingEmail, setRemovingEmail] = useState<string | null>(null);

  const loadAdmins = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await adminFetch('/api/admin/admins', { cache: 'no-store' });
      const payload = (await response.json()) as { admins?: AdminsPayload; error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? 'Error al cargar administradores');
      }

      setAdmins(payload.admins ?? null);
    } catch (error) {
      console.error('Error loading admins:', error);
    } finally {
      setIsLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    void loadAdmins();
  }, [loadAdmins]);

  const isOwner = useMemo(() => {
    return !!admins?.owner?.email && admins.owner.email.toLowerCase() === currentEmail.toLowerCase();
  }, [admins, currentEmail]);

  const handleAddAdmin = async (email = newEmail) => {
    if (!email.trim()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await adminFetch('/api/admin/admins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });

      const payload = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? 'Error al agregar administrador');
      }

      setNewEmail('');
      await loadAdmins();
    } catch (error) {
      console.error('Error adding admin:', error);
      alert(error instanceof Error ? error.message : 'Error al agregar administrador');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveAdmin = async (email: string) => {
    if (!confirm(`¿Quitar a ${email} el acceso a ${agency.name}?`)) {
      return;
    }

    setRemovingEmail(email);
    try {
      const response = await adminFetch('/api/admin/admins', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const payload = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? 'Error al eliminar administrador');
      }

      await loadAdmins();
    } catch (error) {
      console.error('Error removing admin:', error);
      alert(error instanceof Error ? error.message : 'Error al eliminar administrador');
    } finally {
      setRemovingEmail(null);
    }
  };

  return (
    <section className="mx-auto max-w-5xl space-y-4 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
      <h2 className="text-xl font-bold">Administradores de {agency.name}</h2>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Cargando administradores...</p>
      ) : (
        <div className="space-y-3 text-sm">
          <p>
            <strong>Admin principal:</strong> {admins?.owner?.email ?? 'No disponible'}
          </p>
          <div>
            <p className="font-semibold mb-1">Administradores asignados:</p>
            {admins?.additional?.length ? (
              <ul className="space-y-2">
                {admins.additional.map((admin) => (
                  <li key={admin.email} className="flex items-center justify-between gap-2 rounded-md border px-3 py-2">
                    <span>{admin.email}</span>
                    {isOwner ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveAdmin(admin.email)}
                        disabled={removingEmail === admin.email}
                      >
                        {removingEmail === admin.email ? 'Eliminando...' : 'Eliminar'}
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">No hay administradores asignados a esta agencia.</p>
            )}
          </div>
          {isOwner && !!admins?.unassigned?.length && (
            <div className="space-y-2 rounded-md border border-orange-300 p-3">
              <p className="font-semibold">Administradores pendientes de asignación</p>
              <p className="text-muted-foreground">El sistema anterior no guardaba la agencia de estas cuentas. Asigna cada correo a la agencia que le corresponde.</p>
              {admins.unassigned.map((admin) => (
                <div key={admin.email} className="flex flex-wrap items-center justify-between gap-2">
                  <span>{admin.email}</span>
                  <Button variant="outline" size="sm" disabled={isSubmitting} onClick={() => handleAddAdmin(admin.email)}>
                    Asignar a {agency.name}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {isOwner ? (
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            type="email"
            placeholder="correo@ejemplo.com"
            value={newEmail}
            onChange={(event) => setNewEmail(event.target.value)}
          />
          <Button
            onClick={() => handleAddAdmin()}
            disabled={isSubmitting || !newEmail.trim()}
            className="bg-orange-600 hover:bg-orange-700"
          >
            {isSubmitting ? 'Agregando...' : 'Agregar administrador'}
          </Button>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Solo el admin principal puede agregar nuevos administradores.</p>
      )}
    </section>
  );
}
