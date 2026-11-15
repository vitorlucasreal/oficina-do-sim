import { useState, useRef, useEffect } from "react";
import { Product } from "../types";
import { Heart, Star, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

interface ProductCarouselProps {
  products: Product[];
  onProductClick: (product: Product) => void;
  wishlist: Product[];
  onToggleWishlist: (product: Product) => void;
  onNavigateToShop?: () => void;
}

export default function ProductCarousel({
  products,
  onProductClick,
  wishlist,
  onToggleWishlist,
  onNavigateToShop,
}: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout>>(null);

  const [isHovered, setIsHovered] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [tick, setTick] = useState(0);

  // Filter products for the carousel: prioritize best sellers, then highly rated
  const carouselProducts = [...products].sort((a, b) => {
    if (a.isBestSeller && !b.isBestSeller) return -1;
    if (!a.isBestSeller && b.isBestSeller) return 1;
    return b.rating - a.rating;
  }).slice(0, 8); // Take top 8

  // Helper to mark user interaction (touch, drag, wheel, button click)
  // and resume autoplay only after a generous pause (5-6 seconds)
  const markInteraction = (resumeDelayMs = 5000) => {
    setIsInteracting(true);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = setTimeout(() => {
      setIsInteracting(false);
    }, resumeDelayMs);
  };

  const advanceStep = (direction: "left" | "right") => {
    const container = scrollRef.current;
    const setElement = setRef.current;
    if (!container || !setElement) return;

    const gap = container.clientWidth >= 640 ? 24 : 12;
    const jumpWidth = setElement.offsetWidth + gap;
    const cardStep = container.clientWidth >= 1024 ? 264 : (container.clientWidth >= 640 ? 224 : 177);

    if (direction === "right") {
      if (container.scrollLeft >= jumpWidth * 2) {
        container.scrollLeft -= jumpWidth;
      }
      container.scrollBy({ left: cardStep, behavior: "smooth" });
    } else {
      if (container.scrollLeft < cardStep) {
        container.scrollLeft += jumpWidth;
      }
      container.scrollBy({ left: -cardStep, behavior: "smooth" });
    }
  };

  // Comfortable interval-based autoplay
  // Mobile: 4s (4000ms) | Desktop: 5s (5000ms)
  useEffect(() => {
    if (isHovered || isInteracting) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReducedMotion) return;

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const intervalTime = isMobile ? 4000 : 5000;

    timerRef.current = setTimeout(() => {
      advanceStep("right");
      setTick((t) => t + 1);
    }, intervalTime);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isHovered, isInteracting, tick]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const handleScroll = (direction: "left" | "right") => {
    markInteraction(5000);
    advanceStep(direction);
  };

  if (carouselProducts.length === 0) return null;

  const renderCard = (p: Product, idx: number, keyPrefix: string) => {
    const isWish = wishlist.some((item) => item.id === p.id);
    return (
      <div
        key={`${p.id}-${keyPrefix}-${idx}`}
        className="shrink-0 w-[165px] sm:w-[200px] md:w-[220px] lg:w-[240px] bg-white rounded-2xl border border-pink-default/20 overflow-hidden relative group hover:border-gold-default/40 transition-all duration-300 shadow-xs hover:shadow-md flex flex-col justify-between cursor-pointer"
        onClick={() => onProductClick(p)}
      >
        {/* Wishlist toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(p);
          }}
          className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-10 p-1.5 sm:p-2 bg-white/90 hover:bg-white rounded-full text-charcoal/75 hover:text-red-500 transition-transform hover:scale-105 shadow-xs focus:outline-none backdrop-blur-md cursor-pointer"
          aria-label="Adicionar aos favoritos"
        >
          <Heart size={13} className={isWish ? "fill-red-500 text-red-500" : ""} />
        </button>

        {/* 1. Proportional Image: Clean photo without badges overlaying */}
        <div className="aspect-square overflow-hidden bg-offwhite/50 relative border-b border-pink-default/10">
          <img
            src={p.image}
            alt={p.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
          <div className="absolute inset-0 bg-charcoal/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        {/* Card Content in strict order: 2) Name, 3) Badges, 4) Rating, 5) Ver Detalhes */}
        <div className="p-3 sm:p-4 text-left flex flex-col flex-1 justify-between bg-gradient-to-b from-white to-offwhite/50">
          <div className="space-y-1.5">
            {/* 2. Product Name */}
            <h4 className="font-sans text-[13px] sm:text-[14px] font-semibold text-charcoal group-hover:text-gold-dark transition-colors line-clamp-2 leading-snug min-h-[2.4rem]">
              {p.name}
            </h4>

            {/* 3. Badges Row below Name */}
            <div className="flex flex-wrap items-center gap-1 min-h-[20px]">
              {p.isBestSeller && (
                <span className="inline-flex items-center bg-gold-light/60 text-gold-dark text-[8px] sm:text-[8.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-gold-default/30 whitespace-nowrap">
                  Mais Vendido
                </span>
              )}
              {p.customizable && (
                <span className="inline-flex items-center bg-pink-light/70 text-charcoal/80 text-[8px] sm:text-[8.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-pink-default/25 whitespace-nowrap">
                  Personalizável
                </span>
              )}
            </div>

            {/* 4. Rating */}
            <div className="flex items-center gap-1 text-gold-default min-h-[16px]">
              {p.rating > 0 ? (
                <>
                  <Star size={11} className="fill-current" />
                  <span className="text-[11px] sm:text-[12px] font-medium text-charcoal/80 font-sans">
                    {p.rating.toFixed(1)}
                  </span>
                </>
              ) : (
                <span className="text-[10px] text-charcoal/50 italic">Novidade</span>
              )}
            </div>
          </div>

          {/* 5. Ver Detalhes */}
          <div className="pt-2 border-t border-pink-default/15 flex items-center justify-between mt-2.5">
            <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-gold-dark group-hover:text-gold-default border-b border-transparent group-hover:border-gold-default pb-0.5 transition-all font-sans whitespace-nowrap">
              Ver Detalhes
            </span>
            <ArrowRight size={13} className="text-gold-dark group-hover:text-gold-default group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="pt-2 sm:pt-4 pb-10 sm:pb-14 bg-white relative overflow-hidden">
      {/* Infinite Continuous Carousel */}
      <div 
        className="w-full relative group/carousel"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={() => markInteraction(6000)}
        onTouchMove={() => markInteraction(6000)}
        onTouchEnd={() => markInteraction(5000)}
        onPointerDown={() => markInteraction(6000)}
        onWheel={() => markInteraction(4000)}
      >
        {/* Seta Lateral Esquerda */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleScroll("left");
          }}
          className="absolute left-1.5 sm:left-3 md:left-5 top-[42%] -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white text-charcoal/80 hover:text-gold-dark border border-pink-default/30 hover:border-gold-default/50 shadow-sm hover:shadow-md flex items-center justify-center transition-all duration-300 opacity-70 sm:opacity-20 group-hover/carousel:opacity-100 hover:scale-105 backdrop-blur-xs cursor-pointer focus:outline-none min-w-[36px] min-h-[36px]"
          aria-label="Produtos anteriores"
        >
          <ChevronLeft size={18} className="sm:w-5 sm:h-5 -ml-0.5" />
        </button>

        {/* Seta Lateral Direita */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleScroll("right");
          }}
          className="absolute right-1.5 sm:right-3 md:right-5 top-[42%] -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white text-charcoal/80 hover:text-gold-dark border border-pink-default/30 hover:border-gold-default/50 shadow-sm hover:shadow-md flex items-center justify-center transition-all duration-300 opacity-70 sm:opacity-20 group-hover/carousel:opacity-100 hover:scale-105 backdrop-blur-xs cursor-pointer focus:outline-none min-w-[36px] min-h-[36px]"
          aria-label="Próximos produtos"
        >
          <ChevronRight size={18} className="sm:w-5 sm:h-5 -mr-0.5" />
        </button>

        <div 
          ref={scrollRef}
          onScroll={() => markInteraction(4000)}
          className="flex gap-3 sm:gap-6 overflow-x-auto px-4 sm:px-6 md:px-8 pb-3 cursor-grab active:cursor-grabbing no-scrollbar scrollbar-none"
          style={{ 
            scrollbarWidth: 'none', 
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch' 
          }}
        >
          {/* We render exactly 4 sets to ensure there's enough content to scroll seamlessly even on ultrawide screens */}
          
          <div ref={setRef} className="flex gap-3 sm:gap-6 shrink-0">
            {carouselProducts.map((p, idx) => renderCard(p, idx, 's1'))}
          </div>
          
          <div className="flex gap-3 sm:gap-6 shrink-0">
            {carouselProducts.map((p, idx) => renderCard(p, idx, 's2'))}
          </div>
          
          <div className="flex gap-3 sm:gap-6 shrink-0">
            {carouselProducts.map((p, idx) => renderCard(p, idx, 's3'))}
          </div>

          <div className="flex gap-3 sm:gap-6 shrink-0">
            {carouselProducts.map((p, idx) => renderCard(p, idx, 's4'))}
          </div>
        </div>
      </div>

      {/* Botão "Nossa Loja" */}
      {onNavigateToShop && (
        <div className="mt-8 sm:mt-10 text-center relative z-20">
          <button
            onClick={onNavigateToShop}
            className="bg-gold-default hover:bg-gold-dark text-white font-bold py-3.5 px-8 sm:px-10 rounded-full text-xs uppercase tracking-widest transition-all duration-300 shadow-sm hover:shadow-md inline-flex items-center justify-center gap-2 cursor-pointer focus:outline-none hover:-translate-y-0.5 active:translate-y-0"
            aria-label="Conhecer a nossa loja"
          >
            <span>Nossa Loja</span>
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        /* Hide scrollbar for Chrome, Safari and Opera */
        .w-full > div::-webkit-scrollbar {
            display: none;
        }
      `}} />
    </section>
  );
}
