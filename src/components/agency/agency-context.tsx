'use client';

import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { AGENCIES, AGENCY_LIST, AGENCY_COOKIE_KEY, AGENCY_STORAGE_KEY, ADMIN_AGENCY_COOKIE_KEY, ADMIN_AGENCY_HEADER, DEFAULT_AGENCY_ID, getAgency, isAgencyId, type AgencyId } from '@/lib/agencies';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const AGENCY_SESSION_KEY = 'menu-iguana-agency-confirmed';

interface AgencyContextValue {
  agencyId: AgencyId;
  agency: (typeof AGENCIES)[keyof typeof AGENCIES];
  setAgencyId: (agencyId: AgencyId) => void;
  isAgencyReady: boolean;
}

const AgencyContext = createContext<AgencyContextValue | null>(null);

export function AgencyProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [agencyId, setAgencyIdState] = useState<AgencyId>(DEFAULT_AGENCY_ID);
  const [isAgencyReady, setIsAgencyReady] = useState(false);
  const [hasChosenThisSession, setHasChosenThisSession] = useState(false);

  useEffect(() => {
    const requestedAgency = new URLSearchParams(window.location.search).get('agencia');
    setHasChosenThisSession(window.sessionStorage.getItem(AGENCY_SESSION_KEY) === '1');
    if (isAgencyId(requestedAgency)) {
      setAgencyIdState(requestedAgency);
      window.localStorage.setItem(AGENCY_STORAGE_KEY, requestedAgency);
      document.cookie = `${AGENCY_COOKIE_KEY}=${requestedAgency}; Path=/; SameSite=Lax`;
      setIsAgencyReady(true);
      return;
    }

    const stored = window.localStorage.getItem(AGENCY_STORAGE_KEY);
    if (isAgencyId(stored)) {
      setAgencyIdState(stored);
      document.cookie = `${AGENCY_COOKIE_KEY}=${stored}; Path=/; SameSite=Lax`;
    }
    setIsAgencyReady(true);
  }, []);

  const setAgencyId = useCallback((nextAgencyId: AgencyId) => {
    setAgencyIdState(nextAgencyId);
    window.localStorage.setItem(AGENCY_STORAGE_KEY, nextAgencyId);
    document.cookie = `${AGENCY_COOKIE_KEY}=${nextAgencyId}; Path=/; SameSite=Lax`;
  }, []);

  const chooseAgency = useCallback((nextAgencyId: AgencyId) => {
    setAgencyId(nextAgencyId);
    window.sessionStorage.setItem(AGENCY_SESSION_KEY, '1');
    setHasChosenThisSession(true);
  }, [setAgencyId]);

  const value = useMemo(() => ({
    agencyId,
    agency: getAgency(agencyId),
    setAgencyId,
    isAgencyReady,
  }), [agencyId, setAgencyId, isAgencyReady]);

  return (
    <AgencyContext.Provider value={value}>
      {children}
      <Dialog open={!pathname.startsWith('/admin') && isAgencyReady && !hasChosenThisSession} onOpenChange={() => undefined}>
        <DialogContent className="max-w-md border-4 border-black bg-white">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-black">¿Dónde quieres ser atendido?</DialogTitle>
            <DialogDescription className="text-center">
              Elige tu agencia para mostrar su menú y enviar tu pedido al WhatsApp correcto.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 pt-2">
            {AGENCY_LIST.map((branch, index) => (
              <Button key={branch.id} onClick={() => chooseAgency(branch.id)} variant={index === 0 ? 'default' : 'outline'} className={index === 0 ? 'h-12 bg-orange-600 text-base font-bold hover:bg-orange-700' : 'h-12 border-2 border-black text-base font-bold'}>
                {branch.name}
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </AgencyContext.Provider>
  );
}

export function AdminAgencyProvider({ children, initialAgencyId, allowedAgencyIds }: {
  children: ReactNode;
  initialAgencyId: AgencyId;
  allowedAgencyIds: AgencyId[];
}) {
  const [selectedAgencyId, setSelectedAgencyId] = useState(initialAgencyId);
  const agencyId = allowedAgencyIds.includes(selectedAgencyId) ? selectedAgencyId : initialAgencyId;
  const setAgencyId = useCallback((nextAgencyId: AgencyId) => {
    if (!allowedAgencyIds.includes(nextAgencyId)) return;
    document.cookie = `${ADMIN_AGENCY_COOKIE_KEY}=${nextAgencyId}; Path=/; SameSite=Lax`;
    setSelectedAgencyId(nextAgencyId);
  }, [allowedAgencyIds]);

  const value = useMemo(() => ({ agencyId, agency: getAgency(agencyId), setAgencyId, isAgencyReady: true }), [agencyId, setAgencyId]);

  return <AgencyContext.Provider value={value}><Fragment key={agencyId}>{children}</Fragment></AgencyContext.Provider>;
}

export function useAdminFetch() {
  const { agencyId } = useAgency();
  return useCallback((input: string, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    headers.set(ADMIN_AGENCY_HEADER, agencyId);
    return fetch(input, { ...init, headers });
  }, [agencyId]);
}

export function useAgency() {
  const context = useContext(AgencyContext);
  if (!context) throw new Error('useAgency must be used within AgencyProvider');
  return context;
}
