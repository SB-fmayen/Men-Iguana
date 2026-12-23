import { menuData } from '@/lib/menu-data';
import { sanVicenteMenu } from '@/lib/san-vicente-menu';
export const AGENCIES = {
  amatitlan: { id: 'amatitlan', name: 'Amatitlán', whatsapp: '50242872910' },
  sanVicente: { id: 'san-vicente-pacaya', name: 'San Vicente Pacaya', whatsapp: '50242076727' },
} as const;

export type AgencyId = (typeof AGENCIES)[keyof typeof AGENCIES]['id'];
export const DEFAULT_AGENCY_ID: AgencyId = AGENCIES.amatitlan.id;
export const AGENCY_STORAGE_KEY = 'menu-iguana-agency';
export const AGENCY_COOKIE_KEY = 'menu_iguana_agency';
export const ADMIN_AGENCY_COOKIE_KEY = 'menu_iguana_admin_agency';
export const ADMIN_AGENCY_HEADER = 'x-menu-iguana-agency';
export const AGENCY_LIST = Object.values(AGENCIES);

export function isAgencyId(value: unknown): value is AgencyId {
  return AGENCY_LIST.some((agency) => agency.id === value);
}

export function getAgency(agencyId: AgencyId) {
  return AGENCY_LIST.find((agency) => agency.id === agencyId)!;
}

export function getAgencyMenuData(agencyId: AgencyId) {
  const menus: Partial<Record<AgencyId, typeof menuData>> = {
    [AGENCIES.amatitlan.id]: menuData,
    [AGENCIES.sanVicente.id]: sanVicenteMenu,
  };
  return menus[agencyId] ?? [];
}

function stableSlug(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function getSeedCategoryId(categoryName: string) {
  return `seed-category-${stableSlug(categoryName)}`;
}

export function getSeedMenuItemId(categoryName: string, itemName: string) {
  return `seed-item-${stableSlug(categoryName)}-${stableSlug(itemName)}`;
}
