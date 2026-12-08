import { ArrowRight, Pause, Play, Star } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import { BRAND_CONFIG, HERO_CONTENT } from '../data/storeData';
import {
  CustomerReview,
  PageView,
  Perfume,
  PerfumeGender,
  ScentFamily,
  ScentWorld,
} from '../types/store';
import {
  LUXURY_EASE,
  MountReveal,
  ScrollReveal,
  ScrollStaggerItem,
} from './MotionPrimitives';
import { PerfumeCard } from './PerfumeCard';
import { PerfumeImage } from './PerfumeImage';

interface HomePageProps {
  perfumes: Perfume[];
  scentWorlds: ScentWorld[];
  reviews: CustomerReview[];
  isLoading: boolean;
  error: string | null;
  onRetryLoad: () => void;
  onNavigate: (page: PageView) => void;
  onSelectCategory: (filter: { gender?: 'All' | PerfumeGender; family?: 'All' | ScentFamily }) => void;
  onSelectPerfume: (perfume: Perfume, selectedSize?: string) => void;
  onAddToBag: (perfume: Perfume, size: string, price: number, quantity?: number) => void;
}

export function HomePage({
  perfumes,
  scentWorlds,
  reviews,
  isLoading,
  error,
  onRetryLoad,
  onNavigate,
  onSelectCategory,
  onSelectPerfume,
  onAddToBag,
}: HomePageProps) {
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const [videoPlaying, setVideoPlaying] = useState(true);

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const heroTextY = useTransform(heroScrollProgress, [0, 1], ['0%', '8%']);
  const heroTextOpacity = useTransform(heroScrollProgress, [0, 0.9], [1, 0.3]);

  const featuredCollection = perfumes.slice(0, 3);

  const toggleHeroVideo = () => {
    const vid = heroVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
      setVideoPlaying(true);
    } else {
      vid.pause();
      setVideoPlaying(false);
    }
  };

  return (
    <>
      {/* SECTION 1: Full-Bleed Looping Video Hero */}
      <section
        ref={heroSectionRef}
        className="relative min-h-[90vh] flex items-end sm:items-center overflow-hidden border-b border-[#D6DADC]/12"
      >
        <video
          ref={heroVideoRef}
          autoPlay
          muted
          loop
          playsInline
          poster={BRAND_CONFIG.heroPosterPath}
          className="absolute inset-0 w-full h-full object-cover brightness-110"
          aria-hidden="true"
        >
          <source src={BRAND_CONFIG.heroVideoPath} type="video/mp4" />
        </video>

        {/* Contrast Scrim */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#040504]/72 via-[#040504]/38 to-[#040504]/10 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#040504]/85 via-transparent to-[#040504]/30 pointer-events-none"
          aria-hidden="true"
        />

        {/* Overlaid Hero Text */}
        <motion.div
          style={{ y: heroTextY, opacity: heroTextOpacity }}
          className="relative z-10 w-full max-w-[1280px] mx-auto px-5 sm:px-8 pt-32 pb-16 sm:py-24 will-change-transform"
        >
          <div className="max-w-2xl">
            <h1 className="font-display text-[clamp(2.85rem,5.4vw,4.75rem)] font-semibold leading-[1.04] text-[#F3F5F2] text-balance mb-5">
              {HERO_CONTENT.headlineWords.map((word, idx) => (
                <motion.span
                  key={word + idx}
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.06 + idx * 0.075,
                    ease: LUXURY_EASE,
                  }}
                  className="inline-block mr-[0.26em] last:mr-0"
                >
                  {word}
                </motion.span>
              ))}
            </h1>

            <MountReveal delay={0.38} yOffset={18}>
              <p className="text-base sm:text-lg text-[#D6DADC]/88 leading-relaxed max-w-xl mb-8">
                {HERO_CONTENT.subtitle}
              </p>
            </MountReveal>

            <MountReveal delay={0.5} yOffset={16}>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('shop')}
                  className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[46px] text-sm font-semibold bg-[#A6D472] hover:bg-[#B8E288] text-[#040504] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6DADC]"
                >
                  <span>{HERO_CONTENT.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </MountReveal>
          </div>

          {/* Provenance Strip + Video Toggle */}
          <MountReveal delay={0.62} yOffset={14}>
            <div className="mt-14 pt-8 border-t border-[#D6DADC]/16 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 flex-1">
                {HERO_CONTENT.provenanceStats.map((stat) => (
                  <div key={stat.label}>
                    <span className="block text-xs text-[#A6B0A4] mb-1">{stat.label}</span>
                    <span
                      className={`text-sm sm:text-base font-semibold tabular-nums ${
                        stat.isAccent ? 'text-[#A6D472]' : 'text-[#F3F5F2]'
                      }`}
                    >
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleHeroVideo}
                aria-label={videoPlaying ? 'Pause background video' : 'Play background video'}
                className="self-start lg:self-auto inline-flex items-center gap-2 px-3 py-2 text-xs text-[#D6DADC] bg-[#0B110A]/75 hover:bg-[#182414] border border-[#D6DADC]/20 rounded-md backdrop-blur-md transition-colors cursor-pointer"
              >
                {videoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{videoPlaying ? 'Pause Motion' : 'Play Motion'}</span>
              </button>
            </div>
          </MountReveal>
        </motion.div>
      </section>

      {/* SECTION 2: Featured Signature Collection */}
      <section className="py-16 sm:py-24 border-b border-[#D6DADC]/12">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-[#A6D472] mb-2">
                  Featured Selection
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F3F5F2]">
                  House Signatures
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#A6D472] hover:text-[#B8E288] transition-colors cursor-pointer self-start md:self-auto"
              >
                <span>View All {perfumes.length} Perfumes in Shop</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </ScrollReveal>

          {error ? (
            <div className="p-8 bg-[#0B110A] border border-[#A6D472]/30 rounded-xl text-center space-y-3">
              <p className="text-sm text-[#F3F5F2]">{error}</p>
              <button
                type="button"
                onClick={onRetryLoad}
                className="px-4 py-2 text-xs font-semibold bg-[#A6D472] text-[#040504] rounded-md cursor-pointer"
              >
                Retry Loading
              </button>
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-[460px] rounded-lg bg-[#0B110A] border border-[#D6DADC]/10 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {featuredCollection.map((perfume, idx) => (
                <ScrollStaggerItem key={perfume.id} index={idx} className="flex">
                  <PerfumeCard
                    perfume={perfume}
                    onSelectPerfume={onSelectPerfume}
                    onAddToBag={(p, size, price) => onAddToBag(p, size, price, 1)}
                  />
                </ScrollStaggerItem>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: Explore By Gender / Scent Worlds */}
      <section className="py-16 sm:py-24 bg-[#080D07] border-b border-[#D6DADC]/12">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-[#A6D472] mb-2">
                  Curated Categories
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F3F5F2]">
                  Explore by Scent World
                </h2>
              </div>
              <p className="text-sm text-[#A6B0A4] max-w-md">
                Every composition is structured around wearability and climate—select a collection to filter the shop directly.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {scentWorlds.map((world, idx) => (
              <ScrollStaggerItem key={world.gender} index={idx} className="flex">
                <button
                  type="button"
                  onClick={() => onSelectCategory({ gender: world.gender, family: 'All' })}
                  className="group w-full text-left bg-[#0B110A] border border-[#D6DADC]/14 hover:border-[#A6D472]/50 rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A6D472]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#040504]">
                    <PerfumeImage
                      src={world.image}
                      alt={`${world.title} — ${world.subtitle}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#040504]/85 via-[#040504]/25 to-transparent pointer-events-none"
                      aria-hidden="true"
                    />
                    <span className="absolute bottom-3 left-5 text-xs font-medium text-[#A6D472]">
                      {world.subtitle}
                    </span>
                  </div>

                  <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2 mb-2">
                        <h3 className="font-display text-2xl font-semibold text-[#F3F5F2] group-hover:text-[#A6D472] transition-colors">
                          {world.title}
                        </h3>
                        <span className="text-xs font-semibold text-[#D6DADC] tabular-nums">
                          From {BRAND_CONFIG.currencySymbol}
                          {world.startingPrice}
                        </span>
                      </div>
                      <p className="text-sm text-[#A6B0A4] leading-relaxed">
                        {world.description}
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A6D472]">
                      <span>Browse {world.gender} Collection</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </button>
              </ScrollStaggerItem>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: House Philosophy & Private Atelier Feature */}
      <section className="py-16 sm:py-24 border-b border-[#D6DADC]/12 bg-[#040504]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <ScrollReveal className="lg:col-span-6">
              <div className="aspect-[4/3] lg:h-full rounded-xl overflow-hidden border border-[#A6D472]/18 bg-[#0B110A]">
                <PerfumeImage
                  src="/src/assets/images/perfume_emerald_cedar_1796393729556.jpg"
                  alt="Afrail Fragrance faceted emerald crystal flacon on dark stone"
                  className="w-full h-full object-cover"
                />
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.12} className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium tracking-wider uppercase text-[#A6D472]">
                The Afrail Standard
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#F3F5F2] text-balance leading-[1.08]">
                Sculpted Glass, Heavy Extrait Oils, Zero Shortcuts.
              </h2>
              <p className="text-sm sm:text-base text-[#A6B0A4] leading-relaxed">
                Each Afrail Fragrance bottle is filled in small numbered batches after resting
                in darkness for ninety days. From raw Assam oud to cold-pressed green bergamot,
                every composition is built for endurance on skin rather than a brief opening flash.
              </p>

              <div className="grid grid-cols-2 gap-6 py-4 border-y border-[#D6DADC]/12 text-xs">
                <div>
                  <span className="block text-[#717C6F] mb-1">Wear Endurance</span>
                  <span className="text-base font-semibold text-[#F3F5F2] tabular-nums">
                    8 – 14 Hours
                  </span>
                </div>
                <div>
                  <span className="block text-[#717C6F] mb-1">Flacon Volumes</span>
                  <span className="text-base font-semibold text-[#F3F5F2] tabular-nums">
                    50 ml & 100 ml
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="px-5 py-3 min-h-[44px] text-xs font-semibold bg-[#A6D472] hover:bg-[#B8E288] text-[#040504] rounded-md transition-colors cursor-pointer"
                >
                  Read Our Story
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="px-5 py-3 min-h-[44px] text-xs font-medium bg-[#0B110A] hover:bg-[#182414] text-[#F3F5F2] border border-[#D6DADC]/20 rounded-md transition-colors cursor-pointer"
                >
                  Book Scent Consultation
                </button>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* SECTION 5: Verified Customer Reviews */}
      <section className="py-16 sm:py-24 bg-[#080D07] border-b border-[#D6DADC]/12">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-medium tracking-wider uppercase text-[#A6D472] mb-2">
                  Client Impressions
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F3F5F2]">
                  Customer Reviews
                </h2>
              </div>
              <div className="flex items-center gap-3 text-sm text-[#D6DADC]">
                <div className="flex items-center gap-1 text-[#A6D472]" aria-label="4.9 out of 5 stars">
                  <Star className="w-4 h-4 fill-[#A6D472]" />
                  <Star className="w-4 h-4 fill-[#A6D472]" />
                  <Star className="w-4 h-4 fill-[#A6D472]" />
                  <Star className="w-4 h-4 fill-[#A6D472]" />
                  <Star className="w-4 h-4 fill-[#A6D472]" />
                </div>
                <span className="tabular-nums font-semibold">4.9 / 5</span>
                <span className="text-xs text-[#A6B0A4]">Verified Collector Rating</span>
              </div>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {reviews.map((review, idx) => {
              const targetPerfume = perfumes.find((p) => p.id === review.perfumeId);
              return (
                <ScrollStaggerItem key={review.id} index={idx} className="flex">
                  <article className="w-full p-6 sm:p-8 bg-[#0B110A] border border-[#D6DADC]/14 rounded-xl flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div
                          className="flex items-center gap-1 text-[#A6D472]"
                          aria-label={`${review.rating} out of 5 stars`}
                        >
                          {Array.from({ length: review.rating }).map((_, sIdx) => (
                            <Star key={sIdx} className="w-3.5 h-3.5 fill-[#A6D472]" />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => targetPerfume && onSelectPerfume(targetPerfume)}
                          className="text-xs font-medium text-[#A6D472] hover:text-[#B8E288] transition-colors cursor-pointer"
                        >
                          {review.perfumeName} · {review.volume}
                        </button>
                      </div>

                      <p className="text-sm sm:text-[15px] text-[#D6DADC] leading-relaxed">
                        “{review.comment}”
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#D6DADC]/10 flex items-baseline justify-between gap-4 text-xs">
                      <span className="font-semibold text-[#F3F5F2]">{review.reviewerName}</span>
                      <span className="text-[#717C6F]">{review.reviewerContext}</span>
                    </div>
                  </article>
                </ScrollStaggerItem>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
