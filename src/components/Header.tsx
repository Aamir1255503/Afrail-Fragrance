import { ShoppingBag, Menu, X, ChevronDown } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BRAND_CONFIG } from '../data/storeData';
import { PageView, Perfume, PerfumeGender, ScentFamily, ScentWorld } from '../types/store';

interface HeaderProps {
  currentPage: PageView;
  perfumes: Perfume[];
  scentWorlds: ScentWorld[];
  onNavigate: (page: PageView) => void;
  onSelectCategory: (filter: { gender?: 'All' | PerfumeGender; family?: 'All' | ScentFamily }) => void;
  bagCount: number;
  onOpenBag: () => void;
}

const LOGO_PATH = BRAND_CONFIG.logoPath;

export function Header({
  currentPage,
  perfumes,
  scentWorlds,
  onNavigate,
  onSelectCategory,
  bagCount,
  onOpenBag,
}: HeaderProps) {
  const genderSubcategories = useMemo(() => {
    const items: { label: string; detail: string; value: 'All' | PerfumeGender }[] =
      scentWorlds.map((world) => ({
        label: world.gender,
        detail: world.subtitle || world.title,
        value: world.gender,
      }));

    for (const p of perfumes) {
      if (p.category_name && !items.some((i) => i.value === p.category_name)) {
        items.push({ label: p.category_name, detail: p.subcategory_name, value: p.category_name });
      }
    }

    items.push({
      label: 'All Fragrances',
      detail: `Complete ${perfumes.length}-Bottle Lineup`,
      value: 'All',
    });

    return items;
  }, [scentWorlds, perfumes]);

  const scentSubcategories = useMemo(() => {
    const seen = new Set<string>();
    const families: { label: string; value: ScentFamily }[] = [];
    for (const p of perfumes) {
      if (p.subcategory_name && !seen.has(p.subcategory_name)) {
        seen.add(p.subcategory_name);
        families.push({ label: p.subcategory_name, value: p.subcategory_name });
      }
    }
    return families;
  }, [perfumes]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoriesOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCategoriesOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSelectPage = (page: PageView) => {
    onNavigate(page);
    setCategoriesOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChooseGender = (gender: 'All' | PerfumeGender) => {
    onSelectCategory({ gender, family: 'All' });
    setCategoriesOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChooseFamily = (family: ScentFamily) => {
    onSelectCategory({ gender: 'All', family });
    setCategoriesOpen(false);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 z-40 w-auto max-w-[calc(100%-1.5rem)]">
      {/* Compact Centered Glassmorphism Island */}
      <div className="glass-navbar rounded-full px-3 sm:px-5 py-2 flex items-center justify-between gap-3 sm:gap-5">
        {/* Zone 1: Compact Brand Logo + Wordmark */}
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6D472] rounded-full pr-1"
          aria-label="Afrail Fragrance Home"
        >
          <img
            src={LOGO_PATH}
            alt="Afrail Fragrance emblem"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover border border-[#A6D472]/40 bg-black shrink-0"
          />
          <span className="font-display text-lg font-semibold tracking-wide text-[#F3F5F2] whitespace-nowrap">
            Afrail Fragrance
          </span>
        </button>

        {/* Zone 2: Centered Navigation Links + Categories Dropdown */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-0.5"
        >
          <button
            type="button"
            onClick={() => handleSelectPage('home')}
            className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6D472] ${
              currentPage === 'home'
                ? 'bg-[#A6D472]/18 text-[#A6D472] border border-[#A6D472]/35'
                : 'text-[#D6DADC] hover:text-[#F3F5F2] hover:bg-white/6 border border-transparent'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleSelectPage('about')}
            className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6D472] ${
              currentPage === 'about'
                ? 'bg-[#A6D472]/18 text-[#A6D472] border border-[#A6D472]/35'
                : 'text-[#D6DADC] hover:text-[#F3F5F2] hover:bg-white/6 border border-transparent'
            }`}
          >
            About
          </button>

         

          {/* Categories Dropdown Tab */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setCategoriesOpen((prev) => !prev)}
              aria-expanded={categoriesOpen}
              aria-haspopup="true"
              className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6D472] ${
                categoriesOpen
                  ? 'bg-[#A6D472]/18 text-[#A6D472] border border-[#A6D472]/35'
                  : 'text-[#D6DADC] hover:text-[#F3F5F2] hover:bg-white/6 border border-transparent'
              }`}
            >
              <span>Categories</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  categoriesOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {categoriesOpen && (
              <div
                role="menu"
                aria-label="Perfume Categories"
                className="absolute left-1/2 -translate-x-1/2 mt-3 w-[340px] glass-navbar rounded-2xl p-4 shadow-2xl"
              >
                {/* Subcategory Group 1: By Gender */}
                <div className="mb-3">
                  <span className="block px-2 pb-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#A6D472]">
                    By Gender
                  </span>
                  <div className="grid grid-cols-1 gap-1">
                    {genderSubcategories.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        role="menuitem"
                        onClick={() => handleChooseGender(item.value)}
                        className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-white/8 transition-colors flex items-baseline justify-between gap-3 cursor-pointer"
                      >
                        <span className="text-xs font-semibold text-[#F3F5F2]">
                          {item.label}
                        </span>
                        <span className="text-[11px] text-[#A6B0A4] truncate">
                          {item.detail}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subcategory Group 2: By Scent Family */}
                <div className="pt-3 border-t border-[#D6DADC]/12">
                  <span className="block px-2 pb-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#A6D472]">
                    By Scent Family
                  </span>
                  <div className="grid grid-cols-2 gap-1">
                    {scentSubcategories.map((fam) => (
                      <button
                        key={fam.value}
                        type="button"
                        role="menuitem"
                        onClick={() => handleChooseFamily(fam.value)}
                        className="text-left px-2.5 py-1.5 rounded-lg text-xs text-[#D6DADC] hover:text-[#A6D472] hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {fam.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

 <button
            type="button"
            onClick={() => handleSelectPage('shop')}
            className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6D472] ${
              currentPage === 'shop'
                ? 'bg-[#A6D472]/18 text-[#A6D472] border border-[#A6D472]/35'
                : 'text-[#D6DADC] hover:text-[#F3F5F2] hover:bg-white/6 border border-transparent'
            }`}
          >
            Shop
          </button>
          

          <button
            type="button"
            onClick={() => handleSelectPage('contact')}
            className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6D472] ${
              currentPage === 'contact'
                ? 'bg-[#A6D472]/18 text-[#A6D472] border border-[#A6D472]/35'
                : 'text-[#D6DADC] hover:text-[#F3F5F2] hover:bg-white/6 border border-transparent'
            }`}
          >
            Contact Us
          </button>
        </nav>

        {/* Zone 3: Compact Bag Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag, ${bagCount} items`}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 min-h-[36px] text-xs font-semibold text-[#040504] bg-[#A6D472] hover:bg-[#B8E288] rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6DADC]"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bag</span>
            <span className="tabular-nums">({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 text-[#D6DADC] hover:text-[#F3F5F2] border border-[#A6D472]/25 rounded-full cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Glass Dropdown */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden mt-2 glass-navbar rounded-2xl p-2 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleSelectPage('home')}
            className={`w-full text-left px-4 py-2.5 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
              currentPage === 'home'
                ? 'bg-[#A6D472]/18 text-[#A6D472]'
                : 'text-[#D6DADC] hover:text-[#F3F5F2] hover:bg-white/6'
            }`}
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => handleSelectPage('shop')}
            className={`w-full text-left px-4 py-2.5 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
              currentPage === 'shop'
                ? 'bg-[#A6D472]/18 text-[#A6D472]'
                : 'text-[#D6DADC] hover:text-[#F3F5F2] hover:bg-white/6'
            }`}
          >
            Shop
          </button>

          {/* Mobile Categories Accordion */}
          <div className="rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileCategoriesOpen((prev) => !prev)}
              aria-expanded={mobileCategoriesOpen}
              className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-medium text-[#D6DADC] hover:text-[#F3F5F2] hover:bg-white/6 cursor-pointer"
            >
              <span>Categories</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  mobileCategoriesOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {mobileCategoriesOpen && (
              <div className="px-3 pb-2 space-y-2">
                <div>
                  <span className="block px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#A6D472]">
                    By Gender
                  </span>
                  <div className="grid grid-cols-2 gap-1">
                    {genderSubcategories.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => handleChooseGender(item.value)}
                        className="text-left px-2.5 py-1.5 text-xs text-[#F3F5F2] hover:bg-white/8 rounded-lg cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pt-1 border-t border-[#D6DADC]/10">
                  <span className="block px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#A6D472]">
                    By Scent Family
                  </span>
                  <div className="grid grid-cols-2 gap-1">
                    {scentSubcategories.map((fam) => (
                      <button
                        key={fam.value}
                        type="button"
                        onClick={() => handleChooseFamily(fam.value)}
                        className="text-left px-2.5 py-1.5 text-xs text-[#D6DADC] hover:bg-white/8 rounded-lg cursor-pointer"
                      >
                        {fam.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleSelectPage('about')}
            className={`w-full text-left px-4 py-2.5 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
              currentPage === 'about'
                ? 'bg-[#A6D472]/18 text-[#A6D472]'
                : 'text-[#D6DADC] hover:text-[#F3F5F2] hover:bg-white/6'
            }`}
          >
            About
          </button>

          <button
            type="button"
            onClick={() => handleSelectPage('contact')}
            className={`w-full text-left px-4 py-2.5 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
              currentPage === 'contact'
                ? 'bg-[#A6D472]/18 text-[#A6D472]'
                : 'text-[#D6DADC] hover:text-[#F3F5F2] hover:bg-white/6'
            }`}
          >
            Contact Us
          </button>
        </nav>
      )}
    </header>
  );
}
