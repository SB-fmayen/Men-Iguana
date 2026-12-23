import type { CartItem } from '@/components/cart/cart-context';
import { removeRepeatedParentName } from '@/lib/subcategory-routing';

const formatWhatsAppPrice = (price: number) => `Q ${price.toFixed(2)}`;

function getCategoryNameFromId(itemId: string) {
  const parts = itemId.split('::');
  if (parts.length === 2) return parts[0];
  if (parts.length >= 3) return parts[1];
  return '';
}

function formatProductName(categoryName: string) {
  const label = removeRepeatedParentName(categoryName);
  if (label === 'Shukos') return 'Shuko';
  return label || 'Producto no especificado';
}

export function buildWhatsAppMessage(items: CartItem[], total: number) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches';
  const lines = items
    .map((item) =>
      `${item.quantity}x - ${item.name}\nProducto: ${formatProductName(item.categoryLabel ?? getCategoryNameFromId(item.id))}\nPrecio: ${formatWhatsAppPrice(item.price)}\nSubtotal: ${formatWhatsAppPrice(item.price * item.quantity)}`
    )
    .join('\n\n');

  return [
    `${greeting}, deseo ordenar:`,
    '',
    lines,
    '',
    `Total: ${formatWhatsAppPrice(total)} Gracias`,
  ].join('\n');
}
