import { useState } from "react";
import {
  Home,
  Search,
  Heart,
  ShoppingBag,
  User as UserIcon,
  LogOut,
  Package,
  X,
  ChevronRight,
  Info,
  MessageCircle,
} from "lucide-react";
import { User } from "@supabase/supabase-js";

interface MobileBottomNavProps {
  currentView: string;
  setView: (view: string) => void;
  cartCount: number;
  wishlistCount: number;
  openCart: () => void;
  openWishlist: () => void;
  user: User | null;
  profile?: any;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export default function MobileBottomNav({
  currentView,
  setView,
  cartCount,
  wishlistCount,
  openCart,
  openWishlist,
  user,
  profile,
  onOpenAuth,
  onLogout,
}: MobileBottomNavProps) {
  const [isAccountDrawerOpen, setIsAccountDrawerOpen] = useState(false);

  const handleHomeClick = () => {
    setView("home");
    setIsAccountDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearchClick = () => {
    setIsAccountDrawerOpen(false);
    setView("shop");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      const searchInput = document.getElementById("mobile-header-search-input") as HTMLInputElement | null;
      if (searchInput) {
        searchInput.focus();
      }
    }, 150);
  };

  const handleAccountClick = () => {
    setIsAccountDrawerOpen((prev) => !prev);
  };

  const handleNavigateSection = (target: "quem-somos" | "contato") => {
    setIsAccountDrawerOpen(false);
    if (target === "quem-somos") {
      if (currentView !== "home") {
        setView("home");
      }
      setTimeout(() => {
        document.getElementById("quem-somos")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 200);
    } else if (target === "contato") {
      const el = document.getElementById("contato") || document.querySelector("footer");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
      }
    }
  };

  const isHomeActive = currentView === "home" && !isAccountDrawerOpen;
  const isSearchActive = currentView === "shop" && !isAccountDrawerOpen;
  const isAccountActive = currentView === "minha-conta" || isAccountDrawerOpen;

  return (
    <>
      {/* Pinned Bottom Navigation Bar for Mobile */}
      <nav
        aria-label="Navegação inferior mobile"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-pink-default/20 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="grid grid-cols-5 items-center h-16 max-w-lg mx-auto px-1">
          {/* 1. Início */}
          <button
            onClick={handleHomeClick}
            className={`flex flex-col items-center justify-center h-full py-1 transition-colors min-h-[48px] cursor-pointer ${
              isHomeActive
                ? "text-gold-dark font-bold"
                : "text-charcoal/65 hover:text-charcoal font-medium"
            }`}
            aria-label="Ir para o Início"
          >
            <div className="relative">
              <Home size={20} className={isHomeActive ? "stroke-[2.5]" : "stroke-2"} />
            </div>
            <span className="text-[10px] tracking-tight mt-1">Início</span>
          </button>

          {/* 2. Busca */}
          <button
            onClick={handleSearchClick}
            className={`flex flex-col items-center justify-center h-full py-1 transition-colors min-h-[48px] cursor-pointer ${
              isSearchActive
                ? "text-gold-dark font-bold"
                : "text-charcoal/65 hover:text-charcoal font-medium"
            }`}
            aria-label="Buscar produtos na Loja"
          >
            <div className="relative">
              <Search size={20} className={isSearchActive ? "stroke-[2.5]" : "stroke-2"} />
            </div>
            <span className="text-[10px] tracking-tight mt-1">Buscar</span>
          </button>

          {/* 3. Favoritos */}
          <button
            onClick={() => {
              setIsAccountDrawerOpen(false);
              openWishlist();
            }}
            className="flex flex-col items-center justify-center h-full py-1 text-charcoal/65 hover:text-charcoal transition-colors min-h-[48px] cursor-pointer relative"
            aria-label={`Ver Favoritos (${wishlistCount} itens)`}
          >
            <div className="relative">
              <Heart
                size={20}
                className={wishlistCount > 0 ? "fill-red-500 text-red-500 stroke-2" : "stroke-2"}
              />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[9px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center border border-white">
                  {wishlistCount}
                </span>
              )}
            </div>
            <span className="text-[10px] tracking-tight mt-1 font-medium">Favoritos</span>
          </button>

          {/* 4. Carrinho / Sacola */}
          <button
            onClick={() => {
              setIsAccountDrawerOpen(false);
              openCart();
            }}
            className="flex flex-col items-center justify-center h-full py-1 text-charcoal/65 hover:text-charcoal transition-colors min-h-[48px] cursor-pointer relative"
            aria-label={`Ver Sacola (${cartCount} itens)`}
          >
            <div className="relative">
              <ShoppingBag size={20} className="stroke-2" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-gold-default text-white text-[9px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center border border-white shadow-xs">
                  {cartCount}
                </span>
              )}
            </div>
            <span className="text-[10px] tracking-tight mt-1 font-medium">Sacola</span>
          </button>

          {/* 5. Conta / Menu */}
          <button
            onClick={handleAccountClick}
            className={`flex flex-col items-center justify-center h-full py-1 transition-colors min-h-[48px] cursor-pointer ${
              isAccountActive
                ? "text-gold-dark font-bold"
                : "text-charcoal/65 hover:text-charcoal font-medium"
            }`}
            aria-label={user ? "Abrir menu da conta" : "Menu e login"}
          >
            <div className="relative">
              <UserIcon size={20} className={isAccountActive ? "stroke-[2.5]" : "stroke-2"} />
              {user && (
                <span className="absolute -top-0.5 -right-1 w-2 h-2 bg-green-500 rounded-full border border-white" />
              )}
            </div>
            <span className="text-[10px] tracking-tight mt-1 truncate max-w-[56px]">
              {user ? "Conta" : "Entrar"}
            </span>
          </button>
        </div>
      </nav>

      {/* Account & Navigation Drawer (Bottom Sheet) */}
      {isAccountDrawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex flex-col justify-end animate-in fade-in duration-200"
          onClick={() => setIsAccountDrawerOpen(false)}
        >
          <div
            className="bg-white rounded-t-3xl border-t border-pink-default/20 p-5 shadow-2xl animate-in slide-in-from-bottom duration-250 max-h-[85vh] overflow-y-auto"
            style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1.25rem)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Grab Handle */}
            <div className="w-10 h-1 bg-charcoal/20 rounded-full mx-auto mb-4" />

            {/* Header info */}
            <div className="flex items-center justify-between pb-3.5 border-b border-pink-default/15 mb-3">
              <div className="min-w-0 pr-3">
                {user ? (
                  <>
                    <p className="text-[11px] text-charcoal/60 uppercase tracking-wider font-semibold">
                      Conectado como
                    </p>
                    <p className="text-sm font-bold text-charcoal truncate">
                      {profile?.full_name || user.email}
                    </p>
                    {profile?.full_name && (
                      <p className="text-xs text-charcoal/60 truncate">{user.email}</p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="text-sm font-bold text-charcoal">
                      Oficina do Sim
                    </p>
                    <p className="text-xs text-charcoal/60">
                      Tudo o que você precisa para seu grande dia
                    </p>
                  </>
                )}
              </div>
              <button
                onClick={() => setIsAccountDrawerOpen(false)}
                className="p-2 text-charcoal/50 hover:text-charcoal rounded-full bg-offwhite min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer transition-colors"
                aria-label="Fechar menu"
              >
                <X size={18} />
              </button>
            </div>

            {/* Guest Login CTA Button */}
            {!user && (
              <div className="mb-4 bg-pink-light/30 border border-pink-default/20 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-charcoal">Já tem uma conta?</p>
                  <p className="text-[11px] text-charcoal/70">Acesse seus pedidos e favoritos</p>
                </div>
                <button
                  onClick={() => {
                    setIsAccountDrawerOpen(false);
                    onOpenAuth();
                  }}
                  className="px-4 py-2 bg-charcoal text-white hover:bg-black text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0 shadow-xs"
                >
                  Entrar / Cadastrar
                </button>
              </div>
            )}

            {/* User Account Options (if logged in) */}
            {user && (
              <div className="space-y-1.5 pb-3 border-b border-pink-default/15 mb-3">
                {profile && (profile.role === "admin" || profile.role === "owner") && (
                  <button
                    onClick={() => {
                      setIsAccountDrawerOpen(false);
                      setView("admin");
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gold-light/40 transition-colors text-charcoal cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-gold-light/80 flex items-center justify-center text-gold-dark">
                        <Package size={18} />
                      </div>
                      <div>
                        <span className="text-sm font-bold block">Painel Administrativo</span>
                        <span className="text-[11px] text-charcoal/60">Gerenciar produtos e pedidos</span>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-charcoal/40" />
                  </button>
                )}

                <button
                  onClick={() => {
                    setIsAccountDrawerOpen(false);
                    setView("minha-conta");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-pink-light/40 transition-colors text-charcoal cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-pink-light/80 flex items-center justify-center text-charcoal">
                      <UserIcon size={18} />
                    </div>
                    <div>
                      <span className="text-sm font-bold block">Meus Dados & Pedidos</span>
                      <span className="text-[11px] text-charcoal/60">Endereço e histórico de compras</span>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-charcoal/40" />
                </button>
              </div>
            )}

            {/* Site Navigation Links (preserving all links previously in hamburger) */}
            <div className="space-y-1">
              <p className="text-[10px] uppercase tracking-wider text-charcoal/50 font-bold px-3 py-1">
                Navegação
              </p>

              <button
                onClick={() => {
                  setIsAccountDrawerOpen(false);
                  setView("shop");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-pink-light/30 transition-colors text-charcoal cursor-pointer text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-pink-light/50 flex items-center justify-center text-charcoal/80">
                    <Package size={17} />
                  </div>
                  <span className="text-sm font-semibold">Loja & Todos os Produtos</span>
                </div>
                <ChevronRight size={16} className="text-charcoal/35" />
              </button>

              <button
                onClick={() => handleNavigateSection("quem-somos")}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-pink-light/30 transition-colors text-charcoal cursor-pointer text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-pink-light/50 flex items-center justify-center text-charcoal/80">
                    <Info size={17} />
                  </div>
                  <span className="text-sm font-semibold">Quem Somos & Nossa História</span>
                </div>
                <ChevronRight size={16} className="text-charcoal/35" />
              </button>

              <button
                onClick={() => handleNavigateSection("contato")}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-pink-light/30 transition-colors text-charcoal cursor-pointer text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-pink-light/50 flex items-center justify-center text-charcoal/80">
                    <MessageCircle size={17} />
                  </div>
                  <span className="text-sm font-semibold">Contato & Atendimento</span>
                </div>
                <ChevronRight size={16} className="text-charcoal/35" />
              </button>
            </div>

            {/* Logout button (if logged in) */}
            {user && (
              <div className="pt-3 border-t border-pink-default/15 mt-2">
                <button
                  onClick={() => {
                    setIsAccountDrawerOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-red-50 text-red-600 transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-red-100/60 flex items-center justify-center text-red-600">
                      <LogOut size={16} />
                    </div>
                    <span className="text-sm font-bold">Sair da Conta</span>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
