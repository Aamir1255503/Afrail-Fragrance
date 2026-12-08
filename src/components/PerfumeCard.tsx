import { Check, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { Perfume } from '../types/store';
import { PerfumeImage } from './PerfumeImage';

interface PerfumeCardProps {
  perfume: Perfume;
  onSelectPerfume: (perfume: Perfume, selectedSize: string) => void;
  onAddToBag: (perfume: Perfume, size: string, price: number) => void;
}

export function PerfumeCard({ perfume, onSelectPerfume, onAddToBag }: PerfumeCardProps) {
  const [selectedSize, setSelectedSize] = useState<'50 ml' | '100 ml'>('50 ml');
  const [justAdded, setJustAdded] = useState(false);

  const activePrice = selectedSize === '100 ml' ? perfume.price_100ml : perfume.price_50ml;
  const inStock = perfume.stock > 0;

  const handleQuickAdd = () => {
    if (!inStock) return;
    onAddToBag(perfume, selectedSize, activePrice);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group flex flex-col bg-[#0B110A] border border-[#A6D472]/14 rounded-lg overflow-hidden transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:border-[#A6D472]/45">
      {/* Product Visual — 4:3 uniform aspect */}
      <button
        type="button"
        onClick={() => onSelectPerfume(perfume, selectedSize)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#040504] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A6D472]"
        aria-label={`Inspect ${perfume.perfume_name} details`}
      >
        <PerfumeImage
          src={perfume.image}
          alt={`${perfume.perfume_name} by Afrail Fragrance`}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#040504]/80 via-transparent to-transparent pointer-events-none"
          aria-hidden="true"
        />
      </button>

      {/* Product Details Body */}
      <div className="flex flex-col flex-1 p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs text-[#A6B0A4] mb-2">
          <span>{perfume.category_name}</span>
          <span aria-hidden="true">·</span>
          <span>{perfume.subcategory_name}</span>
          <span aria-hidden="true">·</span>
          <span className={inStock ? 'text-[#A6D472]' : 'text-red-400'}>
            {inStock ? `${perfume.stock} in stock` : 'Out of Stock'}
          </span>
        </div>

        {/* Perfume Title & Price */}
        <div className="flex items-baseline justify-between gap-3 mb-2">
          <button
            type="button"
            onClick={() => onSelectPerfume(perfume, selectedSize)}
            className="text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="font-display text-2xl font-semibold text-[#F3F5F2] group-hover:text-[#A6D472] transition-colors">
              {perfume.perfume_name}
            </h3>
          </button>
          <span className="text-lg font-semibold text-[#D6DADC] tabular-nums shrink-0">
            ${activePrice}
          </span>
        </div>

        {/* Description */}
        <p className="text-sm text-[#A6B0A4] leading-relaxed mb-4 line-clamp-2">
          {perfume.description}
        </p>

        {/* Notes Line */}
        <div className="text-xs text-[#717C6F] mb-5 pt-3 border-t border-[#D6DADC]/10">
          <span className="text-[#D6DADC] font-medium">Notes: </span>
          <span>{perfume.notes}</span>
        </div>

        {/* Volume Selector & Actions pinned to bottom */}
        <div className="mt-auto flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#A6B0A4]">Bottle Size</span>
            <div className="inline-flex items-center gap-1 p-1 bg-[#040504] border border-[#D6DADC]/14 rounded-md">
              {(['50 ml', '100 ml'] as const).map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#A6D472] ${
                      isSelected
                        ? 'bg-[#182414] text-[#A6D472] border border-[#A6D472]/55'
                        : 'text-[#A6B0A4] hover:text-[#F3F5F2] border border-transparent'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onSelectPerfume(perfume, selectedSize)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] text-xs font-medium text-[#D6DADC] bg-[#040504] hover:bg-[#111A0E] border border-[#D6DADC]/20 rounded-md transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6D472]"
            >
              <span>Details</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#A6B0A4]" aria-hidden="true" />
            </button>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleQuickAdd}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[42px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6DADC] disabled:opacity-50 disabled:cursor-not-allowed ${
                justAdded
                  ? 'bg-[#74A84B] text-[#040504]'
                  : 'bg-[#A6D472] hover:bg-[#B8E288] text-[#040504]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Added</span>
                </>
              ) : (
                <span>{inStock ? 'Add to Bag' : 'Out of Stock'}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
