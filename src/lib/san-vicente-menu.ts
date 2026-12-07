import type { MenuCategory } from '@/lib/menu-data';
import { Pizza, Sandwich, Soup, Wheat, Wine } from 'lucide-react';

const shukoKinds = [
  ['Chorizo', 10, 25],
  ['Longaniza', 10, 25],
  ['Salami', 10, 25],
  ['Salchicha', 10, 25],
  ['Tocino', 30, 60],
  ['Carne', 30, 60],
  ['Adobado', 25, 50],
  ['Americano', 25, 50],
  ['Mixto', 25, 50],
  ['Chili Dog', 25, 50],
  ['Gringo', 25, 50],
  ['Hawaiano', 25, 50],
  ['Mixto Pizzero', 35, 60],
  ['Al Pastor', 30, 60],
  ['Sándwich Italiano', 35, 60],
  ['Cheese Dog', 35, 70],
  ['Pan Light', 35, 70],
] as const;

export const sanVicenteMenu: MenuCategory[] = [
  {
    name: 'Pizzas de un ingrediente', icon: Pizza,
    items: ['Pepperoni', 'Jamón', 'Salami', 'Carne italiana', 'Salchicha italiana', 'Champiñones', 'Chorizo']
      .map((name) => ({ name, price: 60 })),
  },
  {
    name: 'Pizzas grandes tradicionales', icon: Pizza,
    items: [
      { name: 'Tocino', description: 'Tocino premium y queso.', price: 130 },
      { name: 'Pizza de corazón', description: 'Ingrediente o especialidad a tu elección.', price: 100 },
      { name: '4 Quesos', description: 'Queso cheddar, Monterey, asadero y mozzarella.', price: 100 },
      { name: 'Vegetariana', description: 'Champiñones, chile pimiento, cebolla y aceitunas negras.', price: 130 },
      { name: 'Americana', description: 'Pepperoni, champiñones y salchicha italiana.', price: 130 },
      { name: 'Hawaiana', description: 'Jamón y piña.', price: 130 },
      { name: 'Deluxe', description: 'Pepperoni, champiñones, salchicha italiana, cebolla y chile pimiento.', price: 130 },
      { name: '5 carnes', description: 'Pepperoni, jamón, salami, carne italiana y salchicha italiana.', price: 130 },
      { name: 'Hot Dog Cheese', description: 'Tocino, chorizo, longaniza, salchicha y mostaza.', price: 130 },
      { name: 'Margarita', description: 'Pepperoni, champiñones y tomate.', price: 130 },
    ],
  },
  {
    name: 'Pizzas grandes premium', icon: Pizza,
    items: [
      { name: 'Teocinteca', description: 'Salsa de frijoles, tocino, cebolla, mezcla de 4 quesos, crema y queso parmesano.', price: 130 },
      { name: 'Chimichurri Churrasco', description: 'Tocino, carne asada, tomate, cebolla y un toque de chimichurri.', price: 160 },
      { name: '4 Estaciones', description: '24 porciones. Combina 4 especialidades tradicionales a tu elección.', price: 250 },
      { name: 'Suprema', description: 'Pepperoni, jamón, champiñones, carne italiana, salchicha italiana, cebolla, chile pimiento y aceitunas negras.', price: 160 },
      { name: 'Súper tocineta 1+1', description: '1 libra de tocino premium y 1 libra de queso mozzarella.', price: 160 },
      { name: 'Tejana', description: 'Carne, tocino, cebolla caramelizada, jalapeño y barbacoa.', price: 160 },
      { name: 'Escabechada', description: 'Pepperoni, cebolla y chile en escabeche.', price: 160 },
      { name: 'Cheese Bites Pizza', description: 'Pizza de un ingrediente.', price: 150 },
      { name: '8 Carnes', description: 'Pepperoni, jamón, salami, tocino, chorizo, carne italiana, salchicha italiana y carne asada.', price: 160 },
      { name: 'De la casa', description: 'Pepperoni, jamón, salami, champiñones, carne italiana, salchicha italiana, cebolla, chile pimiento y piña.', price: 175 },
      { name: 'Al pastor', description: 'Chorizo, cebolla, jalapeño y piña.', price: 160 },
      { name: 'Pizza Alfredo', description: 'Salsa especial de queso, tocino, mezcla de 4 quesos y un toque de queso parmesano.', price: 160 },
    ],
  },
  {
    name: 'Pizzas personales', icon: Pizza,
    items: [
      { name: 'Pizza personal de 1 ingrediente', price: 40 },
      { name: 'Pizza personal de especialidad', price: 50 },
    ],
  },
  {
    name: 'Don Calzone', icon: Pizza,
    items: [
      { name: 'Especialidad 1', price: 40 },
      { name: 'Especialidad 2', price: 50 },
    ],
  },
  {
    name: 'Enrollados', icon: Wheat,
    items: [
      { name: 'Especialidad 1', price: 40 },
      { name: 'Especialidad 2', price: 50 },
    ],
  },
  {
    name: 'Shukos', icon: Sandwich,
    items: shukoKinds.flatMap(([name, smallPrice, largePrice]) => [
      { name: `${name} (pequeño)`, price: smallPrice },
      { name: `${name} (grande)`, price: largePrice },
    ]),
  },
  {
    name: 'Hamburguesas', icon: Sandwich,
    items: [
      { name: 'Hamburguesa Simple', description: 'Torta de res y vegetales.', price: 20 },
      { name: 'Quesoburguesa Simple', description: 'Torta de res, queso y vegetales.', price: 25 },
      { name: 'Torito Simple', description: 'Torta de res, huevo, queso y vegetales.', price: 25 },
      { name: 'Quesoburguesa Doble', description: 'Doble torta de res, queso y vegetales.', price: 30 },
      { name: 'Hamburguesa Doble', description: 'Doble torta de res y vegetales.', price: 25 },
      { name: 'Torito Doble', description: 'Doble torta de res, huevo, queso y vegetales.', price: 35 },
      { name: 'Super Torito', description: 'Doble torta de res, doble huevo, doble queso y vegetales.', price: 40 },
    ],
  },
  {
    name: 'Tortillas de harina', icon: Wheat,
    items: [
      { name: 'Res y queso', price: 35 },
      { name: 'Adobado y queso', price: 35 },
      { name: 'Pollo y queso', price: 35 },
      { name: 'Mixta (res, adobado, pollo y queso)', price: 50 },
      { name: 'Camarón con queso y salsa blanca', price: 60 },
      { name: 'Queso extra para tortilla', price: 15 },
    ],
  },
  {
    name: 'Entradas', icon: Soup,
    items: [
      { name: 'Alitas (porción + un aderezo)', price: 50 },
      { name: 'Costillas (porción + un aderezo)', price: 65 },
      { name: 'Cheese Bread (palitos de queso)', price: 25 },
      { name: 'Parmesan Bread', price: 25 },
      { name: 'Fundidos de queso', price: 50 },
      { name: 'Chiles toreados', price: 60 },
      { name: 'Salchi Pizza', price: 30 },
      { name: 'Lasañas (salsa roja a la boloñesa o blanca con tocino o champiñones)', price: 60 },
      { name: 'Pan con ajo', price: 15 },
      { name: 'Pan con mantequilla', price: 15 },
    ],
  },
  {
    name: 'Bebidas', icon: Wine,
    items: [
      { name: 'Licuados', price: 15 },
      { name: 'Horchata salvadoreña', price: 15 },
      { name: 'Gaseosa en lata', price: 10 },
      { name: 'Gaseosa 2 litros', price: 25 },
      { name: 'Té de Chay (frío o caliente)', price: 20 },
      { name: 'Capuchino (frío o caliente)', price: 20 },
      { name: 'Café negro, con cremora o leche', price: 20 },
      { name: 'Chocomilk', price: 15 },
      { name: 'Chocolate', price: 20 },
    ],
  },
];
