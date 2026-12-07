'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Menu, Search } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CartSheet } from '@/components/organisms/cart-sheet';
import { PARENT_MENU_CONFIG, getParentSlugsFromCategory } from '@/lib/subcategory-routing';
import { useFirestore } from '@/firebase';
import { useMenuCollections } from '@/hooks/use-menu-collections';
import { buildCategoriesWithItemCount } from '@/repositories/menu-repository';
import { useAgency } from '@/components/agency/agency-context';
import { AGENCIES, getAgencyMenuData } from '@/lib/agencies';

export function MenuHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuDialogOpen, setMenuDialogOpen] = useState(false);
  const router = useRouter();
  const { agencyId, agency, setAgencyId } = useAgency();

  const firestore = useFirestore();
  const { categories, items } = useMenuCollections(firestore);

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/buscar?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const categoriesSource = useMemo(() => {
    const fromFirestore = buildCategoriesWithItemCount(categories, items, {
      onlyActiveCategories: true,
      onlyActiveItems: true,
    });

    if (fromFirestore.length > 0) {
      return fromFirestore.map((cat) => ({
        id: cat.id,
        name: cat.name,
        parentCategory: cat.parentCategory,
        itemCount: cat.itemCount,
      }));
    }

    // Fallback local mientras se prepara el catálogo independiente de cada agencia.
    return getAgencyMenuData(agencyId).map((cat) => ({
      id: cat.name,
      name: cat.name,
      parentCategory: cat.parentCategory,
      itemCount: cat.items.length,
    }));
  }, [categories, items, agencyId]);

  const menuCards = useMemo(() => {
    const parentCardsBySlug = new Map<string, { id: string; name: string; routeName: string; itemCount: number }>();
    const orderedCards: Array<{ id: string; name: string; routeName: string; itemCount: number }> = [];

    categoriesSource.forEach((category) => {
      const parentSlugs = getParentSlugsFromCategory(category.name, category.parentCategory);

      if (parentSlugs.length === 0) {
        orderedCards.push({
          id: category.id,
          name: category.name,
          routeName: `/menu/${encodeURIComponent(category.name)}`,
          itemCount: category.itemCount,
        });
        return;
      }

      parentSlugs.forEach((parentSlug) => {
        const parentConfig = PARENT_MENU_CONFIG[parentSlug];
        const existing = parentCardsBySlug.get(parentSlug);

        if (!existing) {
          const parentCard = {
            id: `parent-${parentSlug}`,
            name: parentConfig.title,
            routeName: parentConfig.href,
            itemCount: category.itemCount,
          };
          parentCardsBySlug.set(parentSlug, parentCard);
          orderedCards.push(parentCard);
          return;
        }

        existing.itemCount += category.itemCount;
      });
    });

    return orderedCards;
  }, [categoriesSource]);

  return (
    <header className="sticky top-0 z-50 w-full min-w-0 overflow-x-clip bg-black backdrop-blur-xl border-b border-gray-800 shadow-lg">
      <div className="container flex h-auto w-full max-w-screen-2xl flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 md:flex-nowrap md:justify-center md:gap-6 md:px-4">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2 group flex-shrink-0">
          <img 
            src="/iconoIguana.png" 
            alt="La Iguana Logo" 
            className="h-16 w-16 shrink-0 object-contain transition-transform group-hover:scale-105 md:h-32 md:w-32"
          />
          <div>
            
          </div>
        </a>

        {/* Menu Button (Desktop) */}
        <button 
          onClick={() => setMenuDialogOpen(true)}
          className="hidden md:block text-white font-bold text-lg hover:text-orange-500 transition-colors cursor-pointer"
        >
          Menú
        </button>

        {/* Promotions temporarily hidden */}

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 max-w-md">
          <form onSubmit={handleSearch} className="w-full flex items-center">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Buscar platillo..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>

        {/* Mobile Search and Menu */}
        <div className="order-last w-full min-w-0 basis-full md:hidden">
          <form onSubmit={handleSearch} className="w-full min-w-0">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 rounded bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 text-xs"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
              >
                <Search className="h-3 w-3" />
              </button>
            </div>
          </form>
        </div>

        <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2 md:gap-2">
          <label className="sr-only" htmlFor="agency-selector">Agencia</label>
          <select
            id="agency-selector"
            value={agencyId}
            onChange={(event) => setAgencyId(event.target.value as typeof agencyId)}
            className="max-w-28 rounded-md border border-gray-600 bg-gray-900 px-2 py-2 text-xs font-semibold text-white sm:max-w-32 sm:text-sm md:max-w-none"
            aria-label={`Agencia activa: ${agency.name}`}
          >
            <option value={AGENCIES.amatitlan.id}>Amatitlán</option>
            <option value={AGENCIES.sanVicente.id}>San Vicente Pacaya</option>
          </select>
          {/* Mobile Navigation */}
          <div className="md:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="text-white hover:bg-gray-800">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Abrir menú</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
                <nav className="grid gap-4 mt-8">
                  <a href="/" className="flex items-center gap-2.5 mb-4" onClick={handleLinkClick}>
                    <img 
                      src="/iconoIguana.png" 
                      alt="La Iguana Logo" 
                      className="h-10 w-10 object-contain"
                    />
                    <span className="font-bold text-lg text-gray-900">
                      Shukos y Pizza La Iguana
                    </span>
                  </a>
                  <button
                    onClick={() => {
                      setMenuDialogOpen(true);
                      setMobileMenuOpen(false);
                    }}
                    className="text-left px-3 py-2.5 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors font-bold text-orange-600"
                  >
                    Ver Menú
                  </button>
                  {/* Promotions temporarily hidden in mobile menu */}
                </nav>
              </SheetContent>
            </Sheet>
          </div>

          <CartSheet />
        </div>

        {/* Menu Dialog with Categories */}
        <Dialog open={menuDialogOpen} onOpenChange={setMenuDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-3xl font-bold text-gray-900">Menú</DialogTitle>
            </DialogHeader>
            <div className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuCards.map((category) => (
                  <Link
                    key={category.id}
                    href={category.routeName}
                    onClick={() => setMenuDialogOpen(false)}
                  >
                    <div className="flex flex-col h-full rounded-2xl border-4 border-black shadow-md hover:shadow-lg transition-all duration-200 bg-white overflow-hidden cursor-pointer group">
                      <div className="flex gap-4 p-6">
                        <div className="flex-1 flex flex-col justify-center">
                          <h3 className="font-bold text-lg text-black mb-1">
                            {category.name.toUpperCase()}
                          </h3>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
