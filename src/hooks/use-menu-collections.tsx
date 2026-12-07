'use client';

import { collection, query } from 'firebase/firestore';
import { useCollection, useMemoFirebase } from '@/firebase';
import type { Firestore } from 'firebase/firestore';
import type { FirestoreMenuCategory, FirestoreMenuItem } from '@/lib/menu-firestore';
import { useAgency } from '@/components/agency/agency-context';
import { AGENCIES, getAgencyMenuData, getSeedCategoryId, getSeedMenuItemId } from '@/lib/agencies';

export function useMenuCollections(firestore: Firestore) {
  const { agencyId } = useAgency();
  const categoriesQuery = useMemoFirebase(() => query(collection(
    firestore,
    agencyId === AGENCIES.amatitlan.id ? 'categories' : `agencies/${agencyId}/categories`
  )), [firestore, agencyId]);
  const itemsQuery = useMemoFirebase(() => query(collection(
    firestore,
    agencyId === AGENCIES.amatitlan.id ? 'menu_items' : `agencies/${agencyId}/menu_items`
  )), [firestore, agencyId]);

  const categoriesState = useCollection<FirestoreMenuCategory>(categoriesQuery);
  const itemsState = useCollection<FirestoreMenuItem>(itemsQuery);

  const categories = agencyId === AGENCIES.sanVicente.id
    ? (() => {
      const stored = categoriesState.data ?? [];
      const storedById = new Map(stored.map((category) => [category.id, category]));
      const seeded = getAgencyMenuData(agencyId).map((category, index): FirestoreMenuCategory => {
        const id = getSeedCategoryId(category.name);
        return {
          id,
          name: category.name,
          slug: category.name.toLowerCase().replace(/\s+/g, '-'),
          parentCategory: category.parentCategory,
          subcategory: category.subcategory,
          order: index,
          isActive: true,
          ...storedById.get(id),
        };
      });
      const seededIds = new Set(seeded.map((category) => category.id));
      return [...seeded, ...stored.filter((category) => !seededIds.has(category.id))];
    })()
    : categoriesState.data;

  const items = agencyId === AGENCIES.sanVicente.id
    ? (() => {
      const stored = itemsState.data ?? [];
      const storedById = new Map(stored.map((item) => [item.id, item]));
      const seeded = getAgencyMenuData(agencyId).flatMap((category, categoryIndex) => {
        const categoryId = getSeedCategoryId(category.name);
        return category.items.map((item, itemIndex): FirestoreMenuItem => {
          const id = getSeedMenuItemId(category.name, item.name);
          return {
            id,
            name: item.name,
            description: item.description,
            price: item.price,
            options: item.options,
            categoryId,
            categoryName: category.name,
            categorySlug: category.name.toLowerCase().replace(/\s+/g, '-'),
            order: itemIndex + categoryIndex * 100,
            isActive: true,
            ...storedById.get(id),
          };
        });
      });
      const seededIds = new Set(seeded.map((item) => item.id));
      return [...seeded, ...stored.filter((item) => !seededIds.has(item.id))];
    })()
    : itemsState.data;

  return {
    categories,
    items,
    isLoading: categoriesState.isLoading || itemsState.isLoading,
    categoriesError: categoriesState.error,
    itemsError: itemsState.error,
  };
}
