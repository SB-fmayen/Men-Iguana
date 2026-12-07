import { MenuHeader } from '@/components/organisms/menu-header';
import { Footer } from '@/components/organisms/footer';

export default function MenuLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen min-h-dvh flex w-full min-w-0 flex-col overflow-x-clip bg-black">
      <MenuHeader />
      <div className="min-w-0 flex-1 bg-background">
        {children}
      </div>
      <Footer />
    </div>
  );
}
