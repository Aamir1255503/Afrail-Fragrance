import { BRAND_CONFIG } from '../data/storeData';
import { PageView } from '../types/store';

interface FooterProps {
  onNavigate: (page: PageView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#040504] py-12">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-10 border-b border-[#D6DADC]/12">
          <div className="flex items-start gap-3.5">
            <img
              src={BRAND_CONFIG.logoPath}
              alt={`${BRAND_CONFIG.brandName} logo`}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-lg object-cover border border-[#A6D472]/30 bg-black shrink-0"
            />
            <div>
              <span className="font-display text-2xl font-semibold text-[#F3F5F2]">
                {BRAND_CONFIG.brandName}
              </span>
              <p className="text-xs text-[#A6B0A4] mt-1.5 leading-relaxed max-w-xs">
                Independent perfumery dedicated to dark botanicals, rare woods, and enduring extrait compositions.
              </p>
            </div>
          </div>

          <div className="text-xs space-y-2">
            <span className="block font-semibold text-[#F3F5F2]">Flagship Atelier</span>
            <p className="text-[#A6B0A4]">{BRAND_CONFIG.boutique.address}</p>
            <p className="text-[#A6B0A4]">{BRAND_CONFIG.boutique.hours}</p>
            <p className="text-[#A6D472]">{BRAND_CONFIG.boutique.email}</p>
          </div>

          <div className="text-xs space-y-2">
            <span className="block font-semibold text-[#F3F5F2]">Bottle Care & Shipping</span>
            <p className="text-[#A6B0A4]">Store flacons away from direct sunlight below 22°C.</p>
            <p className="text-[#A6B0A4]">
              Complimentary insured courier dispatch over {BRAND_CONFIG.currencySymbol}
              {BRAND_CONFIG.freeShippingThreshold}.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#717C6F]">
          <span>
            © {new Date().getFullYear()} {BRAND_CONFIG.brandName}. All rights reserved.
          </span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-[#F3F5F2] transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="hover:text-[#F3F5F2] transition-colors cursor-pointer"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="hover:text-[#F3F5F2] transition-colors cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="hover:text-[#F3F5F2] transition-colors cursor-pointer"
            >
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
