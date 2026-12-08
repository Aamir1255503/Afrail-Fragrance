import { Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Perfume, PerfumeGender, ScentFamily, ScentWorld } from '../types/store';
import { MountReveal, ScrollStaggerItem } from './MotionPrimitives';
import { PerfumeCard } from './PerfumeCard';

type SortOrder = 'featured' | 'price-asc' | 'price-desc';

interface ShopPageProps {
  perfumes: Perfume[];
  scentWorlds: ScentWorld[];
  isLoading: boolean;
  error: string | null;
  onRetryLoad: () => void;
  selectedGender: 'All' | PerfumeGender;
  onChangeGender: (gender: 'All' | PerfumeGender) => void;
  selectedFamily: 'All' | ScentFamily;
  onChangeFamily: (family: 'All' | ScentFamily) => void;
  onSelectPerfume: (perfume: Perfume, selectedSize: string) => void;
  onAddToBag: (perfume: Perfume, size: string, price: number) => void;
}

export function ShopPage({
  perfumes,
  scentWorlds,
  isLoading,
  error,
  onRetryLoad,
  selectedGender,
  onChangeGender,
  selectedFamily,
  onChangeFamily,
  onSelectPerfume,
  onAddToBag,
}: ShopPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('featured');

  const dynamicFamilies = useMemo<('All' | ScentFamily)[]>(() => {
    const seen = new Set<string>();
    const list: ('All' | ScentFamily)[] = ['All'];
    for (const p of perfumes) {
      if (p.subcategory_name && !seen.has(p.subcategory_name)) {
        seen.add(p.subcategory_name);
        list.push(p.subcategory_name);
      }
    }
    return list;
  }, [perfumes]);

  const dynamicGenders = useMemo<('All' | PerfumeGender)[]>(() => {
    const seen = new Set<string>();
    const list: ('All' | PerfumeGender)[] = ['All'];
    for (const w of scentWorlds) {
      if (w.gender && !seen.has(w.gender)) {
        seen.add(w.gender);
        list.push(w.gender);
      }
    }
    for (const p of perfumes) {
      if (p.category_name && !seen.has(p.category_name)) {
        seen.add(p.category_name);
        list.push(p.category_name);
      }
    }
    return list;
  }, [scentWorlds, perfumes]);

  const filteredPerfumes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = perfumes.filter((p) => {
      const matchesGender = selectedGender === 'All' || p.category_name === selectedGender;
      const matchesFamily = selectedFamily === 'All' || p.subcategory_name === selectedFamily;
      if (!matchesGender || !matchesFamily) return false;
      if (!q) return true;

      const searchableText = [
        p.perfume_name,
        p.category_name,
        p.subcategory_name,
        p.notes,
        p.description,
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(q);
    });

    if (sortOrder === 'price-asc') {
      return [...matched].sort((a, b) => a.price_50ml - b.price_50ml);
    }
    if (sortOrder === 'price-desc') {
      return [...matched].sort((a, b) => b.price_50ml - a.price_50ml);
    }
    return matched;
  }, [perfumes, selectedGender, selectedFamily, searchQuery, sortOrder]);

  return (
    <section className="pt-28 pb-20 bg-[#040504] min-h-[85vh]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* Page Header */}
        <MountReveal>
          <div className="pb-8 mb-8 border-b border-[#D6DADC]/12 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-wider uppercase text-[#A6D472] mb-2">
                Afrail Fragrance · Full Catalog
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F3F5F2]">
                {selectedGender !== 'All'
                  ? `${selectedGender}'s Perfumes`
                  : selectedFamily !== 'All'
                  ? selectedFamily
                  : 'Shop All Perfumes'}
              </h1>
            </div>
            <p className="text-sm text-[#A6B0A4] max-w-md">
              Showing <span className="tabular-nums text-[#F3F5F2] font-medium">{filteredPerfumes.length}</span> of{' '}
              <span className="tabular-nums">{perfumes.length}</span> creations. Choose your bottle volume directly on any card.
            </p>
          </div>
        </MountReveal>

        {/* Controls Bar */}
        <div className="space-y-4 pb-8 mb-8 border-b border-[#D6DADC]/12">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Subcategory Filter Tabs */}
            <div
              className="flex flex-wrap items-center gap-1.5 p-1 bg-[#0B110A] border border-[#A6D472]/16 rounded-lg"
              role="tablist"
              aria-label="Filter by subcategory"
            >
              {dynamicFamilies.map((family) => {
                const isActive = selectedFamily === family;
                return (
                  <button
                    key={family}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onChangeFamily(family)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6D472] ${
                      isActive
                        ? 'bg-[#A6D472] text-[#040504] font-semibold'
                        : 'text-[#A6B0A4] hover:text-[#F3F5F2]'
                    }`}
                  >
                    {family}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#717C6F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search perfume or note..."
                  aria-label="Search perfumes or fragrance notes"
                  className="w-full sm:w-64 pl-9 pr-3 py-2 min-h-[40px] text-xs bg-[#0B110A] text-[#F3F5F2] placeholder:text-[#717C6F] border border-[#D6DADC]/18 rounded-md focus:outline-none focus:border-[#A6D472]"
                />
              </div>

              <div className="relative inline-flex items-center">
                <SlidersHorizontal
                  className="w-3.5 h-3.5 text-[#717C6F] absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                  aria-label="Sort fragrances"
                  className="pl-8 pr-8 py-2 min-h-[40px] text-xs font-medium bg-[#0B110A] text-[#F3F5F2] border border-[#D6DADC]/18 rounded-md focus:outline-none focus-visible:border-[#A6D472] cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Secondary Row: Category Filter */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#717C6F] mr-1">Category:</span>
            {dynamicGenders.map((gender) => {
              const active = selectedGender === gender;
              return (
                <button
                  key={gender}
                  type="button"
                  onClick={() => onChangeGender(gender)}
                  className={`px-3 py-1.5 rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#182414] text-[#A6D472] border-[#A6D472]/50 font-medium'
                      : 'bg-[#0B110A] text-[#A6B0A4] border-[#D6DADC]/14 hover:text-[#F3F5F2]'
                  }`}
                >
                  {gender}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading / Error / Grid */}
        {error ? (
          <div className="py-12 px-6 text-center bg-[#0B110A] border border-[#A6D472]/30 rounded-lg space-y-3">
            <p className="text-sm text-[#F3F5F2]">{error}</p>
            <button
              type="button"
              onClick={onRetryLoad}
              className="px-5 py-2.5 text-xs font-semibold bg-[#A6D472] text-[#040504] rounded-md cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[460px] bg-[#0B110A] border border-[#A6D472]/12 rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : filteredPerfumes.length === 0 ? (
          <div className="py-16 text-center bg-[#0B110A] border border-[#D6DADC]/12 rounded-lg space-y-4">
            <p className="font-display text-2xl text-[#F3F5F2]">No fragrances match your current filter.</p>
            <p className="text-sm text-[#A6B0A4]">
              Reset filters or clear your search query to view the full collection.
            </p>
            <button
              type="button"
              onClick={() => {
                onChangeGender('All');
                onChangeFamily('All');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 text-xs font-semibold bg-[#A6D472] text-[#040504] rounded-md cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPerfumes.map((perfume, idx) => (
              <ScrollStaggerItem key={perfume.id} index={idx}>
                <PerfumeCard
                  perfume={perfume}
                  onSelectPerfume={onSelectPerfume}
                  onAddToBag={onAddToBag}
                />
              </ScrollStaggerItem>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
