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

export function isAgencyId(value: unknown): value is AgencyId {
  return value === AGENCIES.amatitlan.id || value === AGENCIES.sanVicente.id;
}

export function getAgency(agencyId: AgencyId) {
  return agencyId === AGENCIES.amatitlan.id ? AGENCIES.amatitlan : AGENCIES.sanVicente;
}

export function getAgencyMenuData(agencyId: AgencyId) {
  return agencyId === AGENCIES.sanVicente.id ? sanVicenteMenu : menuData;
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
