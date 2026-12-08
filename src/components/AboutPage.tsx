import { ArrowRight } from 'lucide-react';
import { BRAND_CONFIG } from '../data/storeData';
import { PerfumeImage } from './PerfumeImage';
import { MountReveal, ScrollStaggerItem } from './MotionPrimitives';

interface AboutPageProps {
  onGoToShop: () => void;
  onGoToContact: () => void;
}

export function AboutPage({ onGoToShop, onGoToContact }: AboutPageProps) {
  return (
    <section className="pt-28 pb-20 bg-[#040504] min-h-[85vh]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-16">
        {/* Page Header Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch pb-14 border-b border-[#D6DADC]/12">
          <MountReveal className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="text-xs font-medium tracking-wider uppercase text-[#A6D472]">
              The House of Afrail Fragrance
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#F3F5F2] leading-[1.06] text-balance">
              Born from Shadowed Woods and Rare Resins.
            </h1>
            <p className="text-base text-[#A6B0A4] leading-relaxed max-w-xl">
              Founded as an independent botanical perfumery, Afrail Fragrance was created to restore
              depth, restraint, and longevity to modern fine scent. Every edition rejects fleeting
              sweetness in favor of aged agarwood, wild woodland moss, toasted saffron, and cold-pressed citrus.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onGoToShop}
                className="inline-flex items-center gap-2 px-6 py-3 min-h-[44px] text-sm font-semibold bg-[#A6D472] hover:bg-[#B8E288] text-[#040504] rounded-md transition-colors cursor-pointer"
              >
                <span>Explore Collection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onGoToContact}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium bg-[#0B110A] hover:bg-[#182414] text-[#F3F5F2] border border-[#D6DADC]/20 rounded-md transition-colors cursor-pointer"
              >
                <span>Contact Our Atelier</span>
              </button>
            </div>
          </MountReveal>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] lg:h-full rounded-xl overflow-hidden border border-[#A6D472]/20 bg-[#0B110A] relative">
              <PerfumeImage
                src="/src/assets/images/hero_oud_sovereign_1796393727473.jpg"
                alt="Afrail Fragrance bottle resting on emerald marble and obsidian stone"
                className="w-full h-full object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#040504]/80 via-transparent to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div className="absolute bottom-5 left-6 flex items-center gap-3">
                <img
                  src={BRAND_CONFIG.logoPath}
                  alt="Afrail Fragrance crest"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-[#A6D472]/45 bg-black"
                />
                <span className="text-xs font-medium text-[#D6DADC]">
                  Hand-filled in light-shielded emerald & obsidian flacons
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Three Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <ScrollStaggerItem index={0} className="p-6 sm:p-8 bg-[#0B110A] border border-[#D6DADC]/14 rounded-xl space-y-3">
            <span className="text-xs font-semibold text-[#A6D472] tabular-nums">01</span>
            <h2 className="font-display text-2xl font-semibold text-[#F3F5F2]">
              90-Day Dark Cask Aging
            </h2>
            <p className="text-sm text-[#A6B0A4] leading-relaxed">
              Once blended, each concentrate rests for three full months in dark temperature-controlled
              vessels so sharp top notes harmonize naturally with resinous heart and base oils.
            </p>
          </ScrollStaggerItem>

          <ScrollStaggerItem index={1} className="p-6 sm:p-8 bg-[#0B110A] border border-[#D6DADC]/14 rounded-xl space-y-3">
            <span className="text-xs font-semibold text-[#A6D472] tabular-nums">02</span>
            <h2 className="font-display text-2xl font-semibold text-[#F3F5F2]">
              22% to 32% Oil Concentration
            </h2>
            <p className="text-sm text-[#A6B0A4] leading-relaxed">
              We bottle exclusively at Eau de Parfum and Extrait de Parfum strengths. Two sprays
              evolve cleanly on skin across 8 to 14 hours without harsh alcohol flash.
            </p>
          </ScrollStaggerItem>

          <ScrollStaggerItem index={2} className="p-6 sm:p-8 bg-[#0B110A] border border-[#D6D472]/14 rounded-xl space-y-3">
            <span className="text-xs font-semibold text-[#A6D472] tabular-nums">03</span>
            <h2 className="font-display text-2xl font-semibold text-[#F3F5F2]">
              Direct Provenance Sourcing
            </h2>
            <p className="text-sm text-[#A6B0A4] leading-relaxed">
              From single-origin Assam agarwood and Pampore Kashmiri saffron to double-fractionated
              Haitian vetiver, every raw material is traced to harvest season.
            </p>
          </ScrollStaggerItem>
        </div>
      </div>
    </section>
  );
}
