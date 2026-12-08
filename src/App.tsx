import { MotionConfig } from 'motion/react';
import { useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { BagDrawer } from './components/BagDrawer';
import { CheckoutPage } from './components/CheckoutPage';
import { ContactPage } from './components/ContactPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { PerfumeDetailModal } from './components/PerfumeDetailModal';
import { ShopPage } from './components/ShopPage';
import { useStoreData } from './hooks/useStoreData';
import {
  BagItem,
  PageView,
  Perfume,
  PerfumeGender,
  ScentFamily,
} from './types/store';

export default function App() {
  const { perfumes, scentWorlds, reviews, isLoading, error, refetch, addReview } = useStoreData();

  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [shopGender, setShopGender] = useState<'All' | PerfumeGender>('All');
  const [shopFamily, setShopFamily] = useState<'All' | ScentFamily>('All');

  const [detailPerfume, setDetailPerfume] = useState<Perfume | null>(null);
  const [detailInitialSize, setDetailInitialSize] = useState<string | undefined>(undefined);

  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);

  const handleOpenDetails = (perfume: Perfume, size?: string) => {
    setDetailInitialSize(size);
    setDetailPerfume(perfume);
  };

  const handleAddToBag = (perfume: Perfume, size: string, price: number, quantity = 1) => {
    const key = `${perfume.id}-${size}`;
    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          key,
          perfumeId: perfume.id,
          name: perfume.perfume_name,
          size,
          price,
          quantity,
          image: perfume.image,
        },
      ];
    });
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearBag = () => {
    setBagItems([]);
  };

  const navigateTo = (page: PageView) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (filter: {
    gender?: 'All' | PerfumeGender;
    family?: 'All' | ScentFamily;
  }) => {
    if (filter.gender !== undefined) setShopGender(filter.gender);
    if (filter.family !== undefined) setShopFamily(filter.family);
    setCurrentPage('shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="min-h-screen flex flex-col bg-[#040504] text-[#F3F5F2]">
        <Header
          currentPage={currentPage}
          perfumes={perfumes}
          scentWorlds={scentWorlds}
          onNavigate={navigateTo}
          onSelectCategory={handleSelectCategory}
          bagCount={totalBagCount}
          onOpenBag={() => setBagOpen(true)}
        />

        <main className="flex-1">
          {currentPage === 'shop' ? (
            <ShopPage
              perfumes={perfumes}
              scentWorlds={scentWorlds}
              isLoading={isLoading}
              error={error}
              onRetryLoad={() => void refetch()}
              selectedGender={shopGender}
              onChangeGender={setShopGender}
              selectedFamily={shopFamily}
              onChangeFamily={setShopFamily}
              onSelectPerfume={handleOpenDetails}
              onAddToBag={(p, size, price) => handleAddToBag(p, size, price, 1)}
            />
          ) : currentPage === 'about' ? (
            <AboutPage
              onGoToShop={() => navigateTo('shop')}
              onGoToContact={() => navigateTo('contact')}
            />
          ) : currentPage === 'contact' ? (
            <ContactPage perfumes={perfumes} />
          ) : currentPage === 'checkout' ? (
            <CheckoutPage
              perfumes={perfumes}
              items={bagItems}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onClearBag={handleClearBag}
              onAddToBag={handleAddToBag}
              onBackToShop={() => navigateTo('shop')}
            />
          ) : (
            <HomePage
              perfumes={perfumes}
              scentWorlds={scentWorlds}
              reviews={reviews}
              isLoading={isLoading}
              error={error}
              onRetryLoad={() => void refetch()}
              onNavigate={navigateTo}
              onSelectCategory={handleSelectCategory}
              onSelectPerfume={handleOpenDetails}
              onAddToBag={handleAddToBag}
            />
          )}
        </main>

        <Footer onNavigate={navigateTo} />

        <PerfumeDetailModal
          perfume={detailPerfume}
          initialSize={detailInitialSize}
          reviews={reviews}
          onReviewSubmitted={addReview}
          onClose={() => setDetailPerfume(null)}
          onAddToBag={handleAddToBag}
        />

        <BagDrawer
          isOpen={bagOpen}
          items={bagItems}
          onClose={() => setBagOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onProceedToCheckout={() => navigateTo('checkout')}
          onGoToShop={() => navigateTo('shop')}
        />
      </div>
    </MotionConfig>
  );
}
