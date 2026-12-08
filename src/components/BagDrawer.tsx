import { X, Plus, Minus, Trash2, ArrowRight } from 'lucide-react';
import { useEffect } from 'react';
import { BRAND_CONFIG } from '../data/storeData';
import { BagItem } from '../types/store';
import { PerfumeImage } from './PerfumeImage';

interface BagDrawerProps {
  isOpen: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onProceedToCheckout: () => void;
  onGoToShop: () => void;
}

const FREE_SHIPPING_THRESHOLD = BRAND_CONFIG.freeShippingThreshold;
const EXPRESS_SHIPPING_FEE = BRAND_CONFIG.standardShippingFee;

export function BagDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  onGoToShop,
}: BagDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const qualifiesFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0;
  const shippingFee = qualifiesFreeShipping ? 0 : EXPRESS_SHIPPING_FEE;
  const total = subtotal + shippingFee;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#040504]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#090D08] border-l border-[#A6D472]/18 flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 h-16 flex items-center justify-between border-b border-[#D6DADC]/12 shrink-0">
          <h2 className="font-display text-2xl font-semibold text-[#F3F5F2]">
            Shopping Bag
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag drawer"
            className="w-10 h-10 inline-flex items-center justify-center rounded-full text-[#A6B0A4] hover:text-[#F3F5F2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6D472]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        {items.length === 0 ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center gap-4">
            <p className="font-display text-2xl text-[#F3F5F2]">Your bag is empty</p>
            <p className="text-sm text-[#A6B0A4] max-w-xs">
              Visit the Afrail Fragrance shop to choose a perfume and bottle size.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToShop();
              }}
              className="mt-2 px-5 py-2.5 min-h-[42px] bg-[#A6D472] hover:bg-[#B8E288] text-[#040504] text-xs font-semibold rounded-md transition-colors cursor-pointer"
            >
              Go to Shop
            </button>
          </div>
        ) : (
          <>
            {/* Free Shipping Progress */}
            <div className="px-6 py-3.5 bg-[#0B110A] border-b border-[#D6DADC]/10">
              <div className="flex justify-between text-xs mb-2">
                <span className="text-[#A6B0A4]">
                  {qualifiesFreeShipping
                    ? 'Complimentary express shipping unlocked'
                    : `Add $${remainingForFreeShipping} more for complimentary shipping`}
                </span>
                <span className="text-[#A6D472] tabular-nums">{progressPercent}%</span>
              </div>
              <div className="w-full h-1 bg-[#040504] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#A6D472] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Itemized List */}
            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#D6DADC]/10">
              {items.map((item) => (
                <div key={item.key} className="py-4 flex gap-4">
                  <div className="w-20 h-20 rounded-md overflow-hidden bg-[#040504] border border-[#D6DADC]/14 shrink-0">
                    <PerfumeImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-[#F3F5F2] leading-tight">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#A6B0A4] mt-0.5 tabular-nums">
                          {item.size}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[#D6DADC] tabular-nums">
                        ${item.price * item.quantity}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-[#D6DADC]/20 rounded-md bg-[#040504]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-8 h-8 inline-flex items-center justify-center text-[#A6B0A4] hover:text-[#F3F5F2] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium tabular-nums text-[#F3F5F2]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-8 h-8 inline-flex items-center justify-center text-[#A6B0A4] hover:text-[#F3F5F2] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="inline-flex items-center gap-1 text-xs text-[#717C6F] hover:text-[#F3F5F2] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bag Footer */}
            <div className="p-6 bg-[#0B110A] border-t border-[#D6DADC]/14 space-y-4 shrink-0">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#A6B0A4]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#F3F5F2]">${subtotal}</span>
                </div>
                <div className="flex justify-between text-[#A6B0A4]">
                  <span>Express Shipping</span>
                  <span className="tabular-nums text-[#F3F5F2]">
                    {shippingFee === 0 ? 'Complimentary' : `$${shippingFee}`}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#D6DADC]/12 text-base font-semibold text-[#F3F5F2]">
                  <span>Estimated Total</span>
                  <span className="tabular-nums text-[#A6D472]">${total}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onProceedToCheckout();
                }}
                className="w-full py-3 px-6 min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#A6D472] hover:bg-[#B8E288] text-[#040504] text-sm font-semibold rounded-md transition-colors cursor-pointer"
              >
                <span>Continue to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
