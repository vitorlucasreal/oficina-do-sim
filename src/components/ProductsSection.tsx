import { useState, useMemo, useEffect } from "react";
import { Search, SlidersHorizontal, Heart, Sparkles, Star, ShoppingBag, Eye, Check, X } from "lucide-react";
import { CATEGORIES } from "../data";
import { Product } from "../types";
import { useProducts } from "../hooks/useProducts";
import { useCategories } from "../hooks/useCategories";
import { generateSlug } from "../utils/categoryUtils";

interface ProductsSectionProps {
  onProductClick: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  wishlist: Product[];
  toggleWishlist: (product: Product) => void;
  initialSearchQuery?: string;
  initialCategory?: string;
  onCategoryChange?: (categoryId: string) => void;
  onSearchChange?: (query: string) => void;
}

export default function ProductsSection({
  onProductClick,
  onAddToCart,
  wishlist,
  toggleWishlist,
  initialSearchQuery = "",
  initialCategory = "all",
  onCategoryChange,
  onSearchChange,
}: ProductsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || "all");
  const [search, setSearch] = useState(initialSearchQuery);
  const [onlyCustomizable, setOnlyCustomizable] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(200);
  const [sortBy, setSortBy] = useState<string>("recommended");
  const [showFilters, setShowFilters] = useState(false);
  const { products, loading, error } = useProducts();
  const { activeCategories } = useCategories();

  useEffect(() => {
    setSelectedCategory(initialCategory || "all");
  }, [initialCategory]);

  useEffect(() => {
    if (initialSearchQuery !== undefined && initialSearchQuery !== search) {
      setSearch(initialSearchQuery);
    }
  }, [initialSearchQuery]);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    onSearchChange?.(val);
  };

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    onCategoryChange?.(catId);
  };

  const categoriesWithAll = useMemo(() => {
    const list = activeCategories.length > 0 ? activeCategories : CATEGORIES;
    return [
      { id: "all", name: "Todos os Itens", slug: "all", active: true, description: "", image: "", iconName: "" },
      ...list,
    ];
  }, [activeCategories]);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "all") {
      result = result.filter((p) => {
        if (p.categoryId === selectedCategory) return true;
        const catSlug = generateSlug(p.category);
        const selectedCat = categoriesWithAll.find(
          (c) => c.id === selectedCategory || c.slug === selectedCategory
        );
        if (selectedCat) {
          return (
            p.categoryId === selectedCat.id ||
            p.category === selectedCat.slug ||
            p.category.toLowerCase() === selectedCat.name.toLowerCase() ||
            catSlug === selectedCat.slug
          );
        }
        return p.category === selectedCategory || catSlug === selectedCategory;
      });
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }

    if (onlyCustomizable) {
      result = result.filter((p) => p.customizable);
    }

    // Filter by price
    result = result.filter((p) => {
      const price = p.isPromo ? (p.promoPrice ?? p.price) : p.price;
      return price <= maxPrice;
    });

    // Sorting options
    if (sortBy === "price-asc") {
      result.sort((a, b) => {
        const pA = a.isPromo ? (a.promoPrice ?? a.price) : a.price;
        const pB = b.isPromo ? (b.promoPrice ?? b.price) : b.price;
        return pA - pB;
      });
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => {
        const pA = a.isPromo ? (a.promoPrice ?? a.price) : a.price;
        const pB = b.isPromo ? (b.promoPrice ?? b.price) : b.price;
        return pB - pA;
      });
    } else if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "name-asc") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [products, selectedCategory, search, onlyCustomizable, maxPrice, sortBy, categoriesWithAll]);

  return (
    <section id="shop" className="py-10 sm:py-16 bg-white min-h-[80vh] text-left scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
        
        {/* Visual Category quick selection slider */}
        <div className="space-y-4">
          <span className="text-xs uppercase tracking-widest text-gold-dark font-bold bg-gold-light/60 px-3.5 py-1 rounded-full block w-fit">
            Navegar Catálogo
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-charcoal font-semibold tracking-wide">
            Nossos Produtos
          </h2>
          
          <div 
            className="-mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 flex gap-2 sm:gap-3 overflow-x-auto pb-2 no-scrollbar scrollbar-none scroll-smooth"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {categoriesWithAll.map((cat) => {
              const isActive =
                selectedCategory === cat.id ||
                (cat.slug !== "all" && selectedCategory === cat.slug);
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    handleSelectCategory(cat.id);
                    window.scrollTo({ top: 300, behavior: "smooth" });
                  }}
                  className={`px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs font-medium sm:font-semibold tracking-wider uppercase shrink-0 border transition-all duration-200 focus:outline-none cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-gold-default text-white border-gold-default shadow-xs"
                      : "bg-offwhite text-charcoal/80 border-pink-default/20 hover:border-pink-default"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action filter bars */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 sm:gap-4 bg-offwhite p-3.5 sm:p-4 rounded-2xl border border-pink-default/15 shadow-2xs">
          
          {/* Quick search input (desktop view) */}
          <div className="flex w-full md:flex-1 relative items-center">
            <Search size={16} className="absolute left-4 text-charcoal/40" />
            <input
              type="text"
              placeholder="Pesquisar por velinhas, taças, kits..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full bg-white text-sm sm:text-base pl-11 pr-4 py-2.5 rounded-xl border border-pink-default/20 focus:outline-none focus:border-gold-default text-charcoal"
            />
          </div>

          {/* Active mobile search badge (eliminates duplicate input on mobile while showing query and clear action) */}
          {search.trim() ? (
            <div className="flex md:hidden items-center justify-between gap-2 px-3.5 py-2 bg-gold-light/40 border border-gold-default/30 rounded-xl text-xs text-charcoal">
              <div className="flex items-center gap-2 min-w-0">
                <Search size={14} className="text-gold-dark shrink-0" />
                <span className="truncate">
                  Buscando por: <strong className="font-semibold text-charcoal">"{search}"</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                className="shrink-0 text-charcoal/60 hover:text-charcoal p-1 cursor-pointer"
                title="Limpar busca"
                aria-label="Limpar busca"
              >
                <X size={14} />
              </button>
            </div>
          ) : null}

          {/* Filter & Sort Controls: balanced 2-column grid on mobile, inline on desktop */}
          <div className="grid grid-cols-2 md:flex items-center gap-2.5 sm:gap-3 w-full md:w-auto">
            {/* Toggle filter drawer button */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all focus:outline-none cursor-pointer ${
                showFilters || onlyCustomizable || maxPrice < 200
                  ? "border-gold-default bg-gold-light/20 text-gold-dark font-bold"
                  : "border-pink-default/20 bg-white text-charcoal/80"
              }`}
            >
              <SlidersHorizontal size={14} />
              <span>Filtros</span>
            </button>

            {/* Sort order dropdown selector */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full md:w-auto px-3 sm:px-4 py-2.5 rounded-xl border border-pink-default/20 bg-white text-xs sm:text-sm font-semibold text-charcoal/80 focus:outline-none cursor-pointer"
            >
              <option value="recommended">Recomendados</option>
              <option value="price-asc">Menor Preço</option>
              <option value="price-desc">Maior Preço</option>
              <option value="rating">Melhor Avaliados</option>
              <option value="name-asc">Nome (A - Z)</option>
            </select>
          </div>

        </div>

        {/* Collapsible advanced filters drawer block */}
        {showFilters && (
          <div className="bg-pink-light/25 p-6 rounded-2xl border border-pink-default/15 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs animate-in fade-in duration-200">
            {/* Price slider */}
            <div className="space-y-2.5 text-left">
              <div className="flex justify-between font-semibold text-charcoal">
                <span>Preço Máximo</span>
                <span className="text-gold-dark font-bold">Até R$ {maxPrice.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="10"
                max="250"
                step="5"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-gold-default cursor-pointer h-1.5 bg-pink-default/30 rounded-lg appearance-none"
              />
              <div className="flex justify-between text-[10px] text-charcoal/40 font-semibold">
                <span>R$ 10,00</span>
                <span>R$ 250,00</span>
              </div>
            </div>

            {/* Checkbox customization options */}
            <div className="space-y-3 text-left flex flex-col justify-center">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={onlyCustomizable}
                  onChange={(e) => setOnlyCustomizable(e.target.checked)}
                  className="w-4.5 h-4.5 rounded border-pink-default text-gold-default focus:ring-gold-default"
                />
                <div>
                  <span className="font-semibold text-charcoal block group-hover:text-gold-dark">Apenas Itens Personalizáveis</span>
                  <span className="text-[10px] text-charcoal/75">Permitem gravar nomes, monogramas e datas</span>
                </div>
              </label>
            </div>

            {/* Quick reset button */}
            <div className="flex items-center justify-end">
              <button
                onClick={() => {
                  setOnlyCustomizable(false);
                  setMaxPrice(200);
                  setSearch("");
                  handleSelectCategory("all");
                }}
                className="px-5 py-2.5 border border-pink-default/20 hover:border-charcoal hover:bg-white text-charcoal/80 rounded-xl transition-all font-semibold"
              >
                Limpar Todos os Filtros
              </button>
            </div>
          </div>
        )}

        {/* E-shop grid card list */}
        {filteredProducts.length === 0 && !loading && !error ? (
          <div className="py-16 sm:py-24 text-center space-y-4 bg-offwhite/50 rounded-3xl p-6 sm:p-10 border border-pink-default/20">
            <div className="w-16 h-16 rounded-full bg-pink-light/60 flex items-center justify-center text-gold-dark mx-auto">
              <ShoppingBag size={24} />
            </div>
            <div className="space-y-2">
              <h4 className="font-serif text-lg sm:text-xl font-bold text-charcoal">Nenhum produto encontrado</h4>
              <p className="text-xs sm:text-sm text-charcoal/75 max-w-md mx-auto leading-relaxed">
                {search.trim()
                  ? `Não encontramos resultados correspondentes a "${search}". Experimente buscar por outros termos ou limpar a pesquisa.`
                  : "Nenhum produto encontrado para os filtros selecionados."}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setSelectedCategory("all");
                    setOnlyCustomizable(false);
                    setMaxPrice(200);
                  }}
                  className="px-5 py-2.5 bg-gold-default hover:bg-gold-dark text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer shadow-xs"
                >
                  Restaurar Todos os Produtos
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-8 items-stretch">
            {loading ? (
              Array(8).fill(0).map((_, idx) => (
                <div key={idx} className="bg-white rounded-2xl sm:rounded-3xl border border-pink-default/20 overflow-hidden shadow-xs animate-pulse flex flex-col h-[360px] sm:h-[420px]">
                  <div className="aspect-square bg-pink-light/40 w-full" />
                  <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="h-4 w-3/4 bg-gray-200 rounded" />
                      <div className="h-3 w-1/2 bg-gray-200 rounded" />
                    </div>
                    <div className="pt-3 border-t border-pink-default/10 mt-3 flex justify-between">
                      <div className="h-4 w-1/3 bg-gray-200 rounded" />
                      <div className="h-8 w-1/3 bg-gray-200 rounded-lg" />
                    </div>
                  </div>
                </div>
              ))
            ) : error ? (
              <div className="col-span-full py-16 text-center text-red-500 bg-red-50 rounded-3xl border border-red-100 flex flex-col items-center justify-center">
                <span className="font-semibold text-lg mb-2">Ops, algo deu errado.</span>
                <p className="max-w-md mx-auto text-sm">{error}</p>
              </div>
            ) : (
              filteredProducts.map((p) => {
                const isWish = wishlist.some((item) => item.id === p.id);
                return (
                  <div
                    key={p.id}
                    className="bg-white rounded-2xl sm:rounded-3xl border border-pink-default/20 overflow-hidden relative group hover:border-gold-default/45 transition-all duration-300 shadow-xs hover:shadow-md flex flex-col justify-between h-full"
                  >
                    {/* Heart Wishlist Trigger */}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(p)}
                      className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-10 p-1.5 sm:p-2 bg-white/90 hover:bg-white rounded-full text-charcoal/75 hover:text-red-500 transition-colors shadow-sm focus:outline-none cursor-pointer"
                      aria-label="Adicionar aos favoritos"
                    >
                      <Heart size={13} className={isWish ? "fill-red-500 text-red-500" : ""} />
                    </button>

                    {/* 1. Full Photo (Clean, no badges overlaying) */}
                    <div className="relative aspect-square overflow-hidden bg-offwhite/60 border-b border-pink-default/10">
                      <img
                        src={p.image}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-charcoal/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => onProductClick(p)}
                          className="px-3.5 py-2 bg-white text-charcoal hover:bg-gold-default hover:text-white rounded-xl text-[11px] font-bold uppercase tracking-wider transition-colors shadow-lg focus:outline-none cursor-pointer"
                          title="Ver Detalhes do Produto"
                        >
                          Ver Detalhes
                        </button>
                      </div>
                    </div>

                    {/* Content Section: 2. Name -> 3. Badges -> 4. Rating -> 5. Actions / Ver Detalhes */}
                    <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between text-left">
                      <div className="space-y-1.5">
                        {/* 2. Product Name */}
                        <h4
                          onClick={() => onProductClick(p)}
                          className="font-serif text-xs sm:text-sm md:text-base font-bold text-charcoal hover:text-gold-default cursor-pointer transition-colors leading-snug line-clamp-2 min-h-[2.4rem] sm:min-h-[2.7rem]"
                          title={p.name}
                        >
                          {p.name}
                        </h4>

                        {/* 3. Badges Row below Name */}
                        <div className="flex flex-wrap items-center gap-1.5 min-h-[22px]">
                          {p.isBestSeller && (
                            <span className="inline-flex items-center text-[8.5px] sm:text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gold-light/60 text-gold-dark border border-gold-default/30">
                              Mais Vendido
                            </span>
                          )}
                          {p.customizable && (
                            <span className="inline-flex items-center gap-1 text-[8.5px] sm:text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-pink-light/70 text-charcoal/80 border border-pink-default/25">
                              <Sparkles size={9} className="text-gold-dark" />
                              Personalizável
                            </span>
                          )}
                        </div>

                        {/* 4. Rating */}
                        <div className="flex items-center gap-1.5 text-gold-default pt-0.5">
                          <div className="flex">
                            <Star size={11} className="fill-current" />
                          </div>
                          <span className="text-[10px] sm:text-[11px] font-semibold text-charcoal/75">
                            {p.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>

                      {/* 5. Ver Detalhes & Comprar Row */}
                      <div className="pt-2.5 sm:pt-4 border-t border-pink-default/10 mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="text-left">
                          <span className="block font-serif text-sm sm:text-base md:text-lg font-bold text-gold-dark leading-none">
                            R$ {p.price.toFixed(2)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onProductClick(p)}
                            className="text-[10.5px] sm:text-[11.5px] font-semibold text-gold-dark hover:text-gold-default underline uppercase tracking-wider cursor-pointer"
                          >
                            Ver detalhes
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (p.customizable) {
                                onProductClick(p);
                              } else {
                                onAddToCart(p);
                              }
                            }}
                            className="px-2.5 sm:px-3 py-1.5 bg-charcoal hover:bg-gold-default text-white text-[9.5px] sm:text-[10.5px] uppercase tracking-wider font-bold rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer shrink-0"
                            title="Adicionar à sacola"
                          >
                            <ShoppingBag size={12} />
                            <span>Comprar</span>
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        )}

      </div>
    </section>
  );
}
