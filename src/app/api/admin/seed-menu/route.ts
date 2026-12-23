import { NextResponse } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { getCurrentAdminSession, getAdminAgencyCollections, getAdminAgencyErrorResponse } from '@/lib/admin-auth';
import { adminDb } from '@/lib/firebase-admin';
import { DEFAULT_AGENCY_ID, getAgencyMenuData, getSeedCategoryId, getSeedMenuItemId } from '@/lib/agencies';
import { slugifyCategoryName } from '@/lib/menu-firestore';

export async function POST() {
  try {
    const session = await getCurrentAdminSession();

    if (!session) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const { agencyId, categories, menuItems } = await getAdminAgencyCollections();
    const menuData = getAgencyMenuData(agencyId);

    const batch = adminDb.batch();
    let categoriesCount = 0;
    let itemsCount = 0;

    menuData.forEach((category, categoryIndex) => {
      const categorySlug = slugifyCategoryName(category.name);
      const categoryId = agencyId === DEFAULT_AGENCY_ID ? categorySlug : getSeedCategoryId(category.name);
      const categoryRef = categories.doc(categoryId);

      batch.set(
        categoryRef,
        {
          name: category.name,
          slug: categorySlug,
          parentCategory: category.parentCategory ?? null,
          subcategory: category.subcategory ?? null,
          order: categoryIndex,
          isActive: true,
          updatedAt: FieldValue.serverTimestamp(),
          createdAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      categoriesCount += 1;

      category.items.forEach((item, itemIndex) => {
        const itemId = agencyId === DEFAULT_AGENCY_ID
          ? `${categoryId}--${slugifyCategoryName(item.name)}--${itemIndex}`
          : getSeedMenuItemId(category.name, item.name);
        const itemRef = menuItems.doc(itemId);

        batch.set(
          itemRef,
          {
            name: item.name,
            description: item.description ?? '',
            price: item.price,
            options: item.options ?? [],
            categoryId,
            categoryName: category.name,
            categorySlug,
            order: itemIndex,
            isActive: true,
            updatedAt: FieldValue.serverTimestamp(),
            createdAt: FieldValue.serverTimestamp(),
          },
          { merge: true }
        );

        itemsCount += 1;
      });
    });

    await batch.commit();

    return NextResponse.json({ ok: true, categoriesCount, itemsCount });
  } catch (error) {
    const accessError = getAdminAgencyErrorResponse(error);
    if (accessError) return accessError;
    const message = error instanceof Error ? error.message : 'No se pudo importar el menú base.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
