import { useState, useRef, useEffect } from "react";
import {
  Search,
  Heart,
  X,
  User as UserIcon,
  LogOut,
  Package,
} from "lucide-react";
import { User } from "@supabase/supabase-js";

interface HeaderProps {
  currentView: string;
  setView: (view: string) => void;
  cartCount: number;
  wishlistCount: number;
  openCart: () => void;
  openWishlist: () => void;
  openAI: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  user: User | null;
  profile?: any;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export default function Header({
  currentView,
  setView,
  wishlistCount,
  openWishlist,
  searchQuery,
  setSearchQuery,
  user,
  profile,
  onOpenAuth,
  onLogout,
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showDesktopSearch, setShowDesktopSearch] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  // Close desktop user dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Focus input when mobile search is opened
  useEffect(() => {
    if (showMobileSearch && mobileSearchInputRef.current) {
      mobileSearchInputRef.current.focus();
    }
  }, [showMobileSearch]);

  const menuItems = [
    { label: "Início", view: "home" },
    { label: "Loja", view: "shop" },
    { label: "Quem Somos", view: "quem-somos" },
    { label: "Contato", view: "contato" },
  ];

  const handleNavClick = (view: string) => {
    if (view === "contato") {
      setIsMobileMenuOpen(false);
      const footer = document.getElementById("contato");
      if (footer) {
        footer.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: "smooth",
        });
      }
      return;
    }

    const triggerScroll = (id: string) => {
      let attempts = 0;
      const checkAndScroll = () => {
        const el = document.getElementById(id);
        if (el) {
          const yOffset = -90;
          const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
          window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        } else if (attempts < 15) {
          attempts++;
          setTimeout(checkAndScroll, 100);
        }
      };
      setTimeout(checkAndScroll, currentView === view ? 50 : 250);
    };

    if (view === "quem-somos") {
      setView("quem-somos");
      setIsMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    } else if (view === "shop") {
      setView("shop");
      setIsMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setView(view);
    setIsMobileMenuOpen(false);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <>
      {/* Announcement Bar */}
      <div
        id="announcement-bar"
        className="bg-sage-dark text-white py-2 px-4 text-[11px] sm:text-xs tracking-wider text-center font-medium flex items-center justify-center gap-2"
      >
        <span>
          Atendimento Personalizado e Produção Artesanal Exclusiva
        </span>
      </div>

      {/* Sticky Main Header */}
      <header
        id="main-header"
        className="sticky top-0 z-40 bg-[#fdfbf7]/95 backdrop-blur-md border-b border-pink-default/30 transition-all duration-300 shadow-xs relative isolate overflow-visible"
      >
        {/* Background decorative artwork */}
        <div
          className="absolute inset-0 z-0 pointer-events-none overflow-hidden"
          aria-hidden="true"
        >
          <img
            src="/images/imagem_final.png"
            alt=""
            className="absolute left-1/2 top-0 -translate-x-1/2 w-full h-auto"
          />
        </div>

        {/* =========================================================
            DESKTOP LAYOUT (lg+)
        ========================================================== */}
        <div className="hidden lg:flex flex-col items-center w-full max-w-7xl mx-auto px-8 pt-8 pb-6 relative z-20">
          {/* Brand Area */}
          <button
            id="brand-logo-btn"
            onClick={() => handleNavClick("home")}
            className="flex flex-col items-center group focus:outline-none relative z-20 cursor-pointer"
          >
            <img
              src="/images/logo_oficina_sim_1786290754245.jpeg"
              alt="Oficina do Sim Logo"
              className="h-[210px] w-auto object-contain rounded-lg shadow-sm group-hover:scale-[1.02] transition-transform duration-500"
            />
            <span className="text-[15px] text-gold-dark font-medium leading-snug mt-2">
              Tudo o que você precisa para seu grande dia
            </span>
          </button>

          {/* Decorative Divider */}
          <div className="w-64 flex items-center justify-center gap-4 mt-3 mb-5 opacity-100 relative z-20">
            <div className="h-[2px] flex-1 bg-gold-default/80"></div>
            <div className="w-2.5 h-2.5 rotate-45 bg-gold-dark"></div>
            <div className="h-[2px] flex-1 bg-gold-default/80"></div>
          </div>

          {/* Navigation & Icons Row */}
          <div className="w-full flex items-center justify-center relative z-30">
            {/* Desktop Navigation */}
            <nav
              id="desktop-nav"
              className="flex items-center justify-center gap-12 relative z-30"
            >
              {menuItems.map((item) => (
                <button
                  key={item.view}
                  onClick={() => handleNavClick(item.view)}
                  className={`text-[14px] tracking-[0.15em] uppercase transition-all duration-200 relative py-1 hover:text-gold-default focus:outline-none cursor-pointer ${
                    currentView === item.view
                      ? "text-gold-default font-semibold"
                      : "text-charcoal/75 font-medium"
                  }`}
                >
                  {item.label}
                  {currentView === item.view && (
                    <span className="absolute bottom-0 left-0 w-full h-[2px] bg-gold-default rounded-full" />
                  )}
                </button>
              ))}
            </nav>

            {/* Desktop Action Icons */}
            <div className="ml-14 flex items-center gap-2 relative z-[100]">
              {/* Desktop Search Bar */}
              <div className="relative flex items-center">
                {showDesktopSearch ? (
                  <div className="flex items-center border border-pink-default/50 rounded-full bg-pink-light px-3 py-1.5 transition-all w-52 z-[500]">
                    <input
                      type="text"
                      placeholder="Buscar..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        if (currentView !== "shop") {
                          setView("shop");
                        }
                      }}
                      className="text-xs text-charcoal bg-transparent border-none outline-none w-full placeholder-charcoal/50"
                      autoFocus
                    />
                    <button
                      onClick={() => {
                        setShowDesktopSearch(false);
                        setSearchQuery("");
                      }}
                      className="text-charcoal/40 hover:text-charcoal transition-colors focus:outline-none ml-1 cursor-pointer"
                      aria-label="Limpar busca"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowDesktopSearch(true)}
                    className="p-2 text-charcoal/80 hover:text-gold-default hover:bg-gold-light/40 rounded-full transition-colors focus:outline-none min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                    title="Buscar produtos"
                    aria-label="Buscar produtos"
                  >
                    <Search size={22} />
                  </button>
                )}
              </div>

              {/* Desktop User Account / Auth */}
              {user ? (
                <div ref={userMenuRef} className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className={`p-2 rounded-full transition-colors focus:outline-none flex items-center justify-center min-w-[36px] min-h-[36px] cursor-pointer ${
                      isUserMenuOpen
                        ? "text-gold-dark bg-gold-light/50"
                        : "text-charcoal/80 hover:text-gold-default hover:bg-gold-light/40"
                    }`}
                    title="Minha Conta"
                    aria-label="Minha Conta"
                    aria-expanded={isUserMenuOpen}
                  >
                    <UserIcon size={22} />
                  </button>

                  {/* Desktop Dropdown Menu on Click & Hover */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-pink-default/20 rounded-2xl shadow-xl py-2 z-[9999] animate-in fade-in duration-150">
                      <div className="px-4 py-2 border-b border-pink-default/10 mb-1">
                        <p className="text-[11px] font-semibold text-charcoal/50 uppercase tracking-wider">Conectado como</p>
                        <p className="text-xs font-bold text-charcoal truncate">
                          {profile?.full_name || user.email}
                        </p>
                      </div>

                      {profile && (profile.role === "admin" || profile.role === "owner") && (
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setView("admin");
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs font-semibold text-charcoal/85 hover:bg-pink-light/40 hover:text-gold-dark transition-colors flex items-center gap-2.5 cursor-pointer"
                        >
                          <Package size={16} />
                          Painel Admin
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          setView("minha-conta");
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-charcoal/85 hover:bg-pink-light/40 hover:text-gold-dark transition-colors flex items-center gap-2.5 cursor-pointer"
                      >
                        <UserIcon size={16} />
                        Minha Conta
                      </button>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2.5 cursor-pointer border-t border-pink-default/10 mt-1"
                      >
                        <LogOut size={16} />
                        Sair
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={onOpenAuth}
                  className="p-2 text-charcoal/80 hover:text-gold-default hover:bg-gold-light/40 rounded-full transition-colors focus:outline-none min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                  title="Entrar ou Cadastrar"
                  aria-label="Entrar ou Cadastrar"
                >
                  <UserIcon size={22} />
                </button>
              )}

              {/* Desktop Favorites Icon */}
              <button
                onClick={openWishlist}
                className="p-2 text-charcoal/80 hover:text-red-500 hover:bg-pink-light/60 rounded-full transition-all relative focus:outline-none min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer"
                title="Lista de desejos"
                aria-label="Lista de desejos"
              >
                <Heart
                  size={22}
                  className={wishlistCount > 0 ? "fill-red-500 text-red-500" : ""}
                />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold border border-white">
                    {wishlistCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* =========================================================
            MOBILE LAYOUT (Clean Header + Prominent Brand + Horizontal Search)
            Enhanced presence for the brand logo & keyboard blur on search
        ========================================================== */}
        <div className="lg:hidden flex flex-col items-center w-full px-4 pt-3.5 pb-2.5 relative z-20">
          {/* Logo centralizado com presença, proporção e elegância */}
          <div className="flex flex-col items-center justify-center w-full">
            <button
              onClick={() => handleNavClick("home")}
              className="flex flex-col items-center justify-center focus:outline-none cursor-pointer max-w-full group"
              aria-label="Ir para a página inicial da Oficina do Sim"
            >
              <img
                src="/images/logo_oficina_sim_1786290754245.jpeg"
                alt="Oficina do Sim"
                className="h-20 sm:h-24 min-[400px]:h-[86px] w-auto max-w-[280px] min-[360px]:max-w-[320px] min-[400px]:max-w-[360px] object-contain rounded-lg transition-transform duration-300 drop-shadow-xs group-hover:scale-[1.01]"
              />
            </button>
            <span className="text-[12px] sm:text-[13px] text-gold-dark font-medium font-serif italic leading-tight mt-1.5 text-center tracking-wide">
              Tudo o que você precisa para seu grande dia
            </span>

            {/* Ornamento dourado sutil */}
            <div className="flex items-center justify-center gap-2.5 my-1.5 opacity-80">
              <div className="h-[1px] w-12 bg-gold-default/60"></div>
              <div className="w-1.5 h-1.5 rotate-45 bg-gold-dark/70"></div>
              <div className="h-[1px] w-12 bg-gold-default/60"></div>
            </div>
          </div>

          {/* Campo de busca horizontal acessível e destacado com fechamento de teclado mobile */}
          <div className="w-full max-w-md mx-auto pt-1 pb-0.5">
            <div className="relative flex items-center bg-white border border-pink-default/35 focus-within:border-gold-default/80 focus-within:ring-2 focus-within:ring-gold-default/20 rounded-full px-3.5 py-2 shadow-xs transition-all">
              <button
                type="button"
                onClick={() => {
                  mobileSearchInputRef.current?.blur();
                  if (currentView !== "shop") {
                    setView("shop");
                  }
                  setTimeout(() => {
                    const shopEl = document.getElementById("shop");
                    if (shopEl) {
                      const yOffset = -90;
                      const y = shopEl.getBoundingClientRect().top + window.pageYOffset + yOffset;
                      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
                    }
                  }, 120);
                }}
                className="text-charcoal/50 hover:text-gold-dark p-0.5 mr-2 shrink-0 cursor-pointer focus:outline-none"
                aria-label="Confirmar pesquisa"
              >
                <Search size={16} />
              </button>

              <input
                ref={mobileSearchInputRef}
                id="mobile-header-search-input"
                type="text"
                placeholder="Buscar lembrancinhas, kits, velas..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (currentView !== "shop") {
                    setView("shop");
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.currentTarget.blur();
                    if (currentView !== "shop") {
                      setView("shop");
                    }
                    setTimeout(() => {
                      const shopEl = document.getElementById("shop");
                      if (shopEl) {
                        const yOffset = -90;
                        const y = shopEl.getBoundingClientRect().top + window.pageYOffset + yOffset;
                        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
                      }
                    }, 120);
                  }
                }}
                onFocus={() => {
                  if (currentView !== "shop" && searchQuery.trim().length > 0) {
                    setView("shop");
                  }
                }}
                className="w-full text-xs text-charcoal bg-transparent border-none outline-none placeholder-charcoal/50"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-charcoal/40 hover:text-charcoal p-1 cursor-pointer transition-colors"
                  aria-label="Limpar pesquisa"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
