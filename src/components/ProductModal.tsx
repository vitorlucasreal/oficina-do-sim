import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Heart, Star, Sparkles, Check, ShoppingBag, HelpCircle, Maximize2, ZoomIn } from "lucide-react";
import { Product, Customizations } from "../types";
import { trackViewItem } from "../lib/analytics";
import ProductLightbox from "./ProductLightbox";

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart?: (product: Product, quantity: number, customizations?: Customizations) => void;
  isWishlisted?: boolean;
  toggleWishlist?: (product: Product) => void;
}

export default function ProductModal({
  product,
  onClose,
  onAddToCart,
  isWishlisted = false,
  toggleWishlist
}: ProductModalProps) {
  // Hooks declarados incondicionalmente no topo (conforme Rules of Hooks)
  const [quantity, setQuantity] = useState(1);
  const [custObs, setCustObs] = useState("");
  const [activeImage, setActiveImage] = useState(product?.image || "");
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Lista unificada e deduplicada da imagem principal e imagens secundárias reais do produto
  const allImages = (function getImages() {
    if (!product) return [];
    const list: string[] = [];
    if (product.image && typeof product.image === "string" && product.image.trim()) {
      list.push(product.image.trim());
    }
    if (Array.isArray(product.galleryImages)) {
      for (const img of product.galleryImages) {
        if (img && typeof img === "string" && img.trim() && !list.includes(img.trim())) {
          list.push(img.trim());
        }
      }
    }
    return list;
  })();

  // Sincroniza a imagem ativa, rastreamento e campos quando o produto muda
  useEffect(() => {
    if (product) {
      trackViewItem(product);
      setActiveImage(product.image || "");
      setQuantity(1);
      setCustObs("");
    }
  }, [product?.id, product?.image]);

  const handleAddToCart = () => {
    if (!product) return;
    const customizations: Customizations | undefined = custObs.trim()
      ? { observations: custObs.trim() }
      : undefined;

    if (onAddToCart) {
      onAddToCart(product, quantity, customizations);
    }
    onClose();
  };

  const handlePrevImage = () => {
    if (allImages.length <= 1) return;
    const currentIndex = allImages.indexOf(activeImage);
    const prevIndex = currentIndex <= 0 ? allImages.length - 1 : currentIndex - 1;
    setActiveImage(allImages[prevIndex]);
  };

  const handleNextImage = () => {
    if (allImages.length <= 1) return;
    const currentIndex = allImages.indexOf(activeImage);
    const nextIndex = currentIndex >= allImages.length - 1 ? 0 : currentIndex + 1;
    setActiveImage(allImages[nextIndex]);
  };

  // Retorno condicional estritamente após todos os Hooks
  if (!product) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] overflow-y-auto flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-charcoal/40 backdrop-blur-xs"
        />

        {/* Modal Main Frame */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-4xl max-h-[92vh] sm:max-h-[90vh] overflow-y-auto modal-scrollbar shadow-2xl relative z-10 border border-pink-default/10 text-left grid grid-cols-1 md:grid-cols-2 my-auto"
        >
          {/* Close button top-right */}
          <button
            onClick={onClose}
            aria-label="Fechar detalhes do produto"
            className="absolute top-3 right-3 sm:top-4 sm:right-4 w-9 h-9 sm:w-10 sm:h-10 bg-white/90 hover:bg-white rounded-full shadow-sm text-charcoal/75 hover:text-charcoal transition-colors z-20 focus:outline-none flex items-center justify-center cursor-pointer"
          >
            <X size={18} />
          </button>

          {/* Left panel: Product visual galleries */}
          <div className="p-4 sm:p-6 md:p-8 space-y-3.5 sm:space-y-4 bg-offwhite border-b md:border-b-0 md:border-r border-pink-default/15 flex flex-col justify-between">
            <div className="space-y-3">
              {/* Main Image Frame with aspect-square and object-contain */}
              <div className="relative aspect-square rounded-2xl overflow-hidden border border-pink-default/15 bg-[#fcfbf9] group flex items-center justify-center p-2.5">
                <img
                  src={activeImage || product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  onClick={() => setIsLightboxOpen(true)}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.02] cursor-zoom-in"
                />

                {/* Botão de Ampliar / Zoom */}
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(true)}
                  className="absolute bottom-2.5 right-2.5 px-2.5 py-1.5 rounded-full bg-white/95 hover:bg-white text-charcoal/80 hover:text-gold-dark text-[11px] font-semibold shadow-sm flex items-center gap-1.5 transition-all opacity-90 sm:opacity-0 group-hover:opacity-100 cursor-pointer border border-pink-default/20 backdrop-blur-xs"
                  title="Ampliar foto em detalhes"
                  aria-label="Ampliar foto"
                >
                  <Maximize2 size={13} />
                  <span>Ampliar</span>
                </button>

                {/* Controles de Navegação Anterior/Próxima quando houver mais de uma imagem */}
                {allImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      aria-label="Imagem anterior"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-charcoal shadow-sm flex items-center justify-center opacity-85 sm:opacity-0 group-hover:opacity-100 transition-opacity focus:outline-none cursor-pointer border border-pink-default/20"
                    >
                      &#8249;
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImage}
                      aria-label="Próxima imagem"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-charcoal shadow-sm flex items-center justify-center opacity-85 sm:opacity-0 group-hover:opacity-100 transition-opacity focus:outline-none cursor-pointer border border-pink-default/20"
                    >
                      &#8250;
                    </button>
                  </>
                )}
              </div>

              {/* Miniaturas da Galeria (apenas quando houver mais de uma imagem cadastrada) */}
              {allImages.length > 1 && (
                <div
                  className="flex gap-2 overflow-x-auto pb-1 pt-0.5 no-scrollbar scrollbar-none touch-pan-x"
                  style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
                >
                  {allImages.map((img, i) => {
                    const isSelected = activeImage === img;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveImage(img)}
                        aria-label={`Visualizar imagem ${i + 1} de ${product.name}`}
                        className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border shrink-0 transition-all focus:outline-none cursor-pointer bg-white ${
                          isSelected
                            ? "border-gold-default ring-2 ring-gold-light/60 scale-[1.02] shadow-xs"
                            : "border-pink-default/20 hover:border-gold-default/40 opacity-70 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={img}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quality Seals */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-[10px] text-charcoal/75">
              <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-pink-default/10">
                <Sparkles size={14} className="text-gold-default" />
                <span>Personalização Única</span>
              </div>
              <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-pink-default/10">
                <Check size={14} className="text-sage-default" />
                <span>Produção Artesanal</span>
              </div>
            </div>
          </div>

          {/* Right panel: Customizations and addToCart action triggers */}
          <div className="p-4 sm:p-6 md:p-8 flex flex-col justify-between space-y-4 sm:space-y-6">
            <div className="space-y-3.5 sm:space-y-4">
              
              <div className="flex justify-between items-start gap-3 md:pr-12">
                <div>
                  <span className="text-[9px] font-bold text-gold-dark uppercase tracking-widest block bg-gold-light/60 px-2.5 py-0.5 rounded-full w-fit">
                    {product.categoryRef?.name || (product.category ? product.category.replace("-", " ") : "Mimo Especial")}
                  </span>
                  <h3 className="font-serif text-lg sm:text-xl md:text-2xl font-bold text-charcoal mt-1.5 leading-snug">
                    {product.name}
                  </h3>
                </div>
                
                {/* Wishlist toggle */}
                <button
                  onClick={() => toggleWishlist?.(product)}
                  aria-label={isWishlisted ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                  className={`p-2 sm:p-2.5 rounded-full border transition-colors shrink-0 focus:outline-none min-w-[36px] min-h-[36px] flex items-center justify-center cursor-pointer ${
                    isWishlisted ? "border-red-100 bg-red-50 text-red-500" : "border-pink-default/20 hover:bg-pink-light/30 text-charcoal/75"
                  }`}
                >
                  <Heart size={16} className={isWishlisted ? "fill-current" : ""} />
                </button>
              </div>

              {/* Rating stars */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <div className="flex text-gold-default">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={13} className="fill-current" />
                  ))}
                </div>
                <span className="text-xs font-semibold text-charcoal/80">
                  {product.rating.toFixed(1)} &bull; 100% de avaliações positivas
                </span>
              </div>

              {/* Pricing section */}
              <div className="flex items-baseline gap-2 pb-3 border-b border-pink-default/15">
                <span className="font-serif text-xl sm:text-2xl font-bold text-gold-dark">
                  R$ {product.price.toFixed(2)}
                </span>
              </div>

              <p className="text-charcoal/80 text-xs sm:text-sm md:text-base leading-relaxed">
                {product.description}
              </p>

              {/* Campo neutro de observações sobre o pedido */}
              <div className="space-y-1.5 pt-3 border-t border-pink-default/15 text-left">
                <label className="text-[11px] sm:text-xs uppercase tracking-wider text-charcoal/75 font-bold block">
                  Observações sobre o pedido
                </label>
                <textarea
                  placeholder="Se desejar, informe alguma preferência para este produto..."
                  value={custObs}
                  onChange={(e) => setCustObs(e.target.value)}
                  maxLength={250}
                  className="w-full text-xs px-3.5 py-2.5 bg-white border border-pink-default/20 focus:outline-none focus:border-gold-default rounded-xl h-20 resize-none text-charcoal placeholder:text-charcoal/40"
                />
              </div>
            </div>

            {/* Quantity Selector and trigger buttons */}
            <div className="space-y-3 pt-3 border-t border-pink-default/15">
              <div className="flex justify-between items-center">
                <span className="text-xs uppercase tracking-widest text-charcoal/75 font-bold">Quantidade</span>
                <div className="flex items-center border border-pink-default/20 rounded-xl bg-offwhite p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Diminuir quantidade"
                    className="w-8 h-8 flex items-center justify-center text-charcoal/75 hover:text-charcoal font-bold text-sm focus:outline-none cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-10 text-center text-xs font-bold text-charcoal">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    aria-label="Aumentar quantidade"
                    className="w-8 h-8 flex items-center justify-center text-charcoal/75 hover:text-charcoal font-bold text-sm focus:outline-none cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full bg-gold-default hover:bg-gold-dark text-white py-3.5 px-6 rounded-2xl text-xs sm:text-sm uppercase tracking-wider font-bold flex items-center justify-center gap-2.5 transition-all shadow-md hover:shadow-lg cursor-pointer text-center min-h-[44px]"
                >
                  <ShoppingBag size={18} className="shrink-0" />
                  <span>Adicionar à Sacola</span>
                </button>
                <p className="text-[10px] sm:text-[11px] text-charcoal/60 text-center mt-2 leading-tight">
                  Dúvidas sobre personalização? Finalize sua sacola e você poderá alinhar os detalhes no WhatsApp.
                </p>
              </div>
            </div>

          </div>
        </motion.div>
      </div>

      {/* Lightbox / Zoom Modal com controles responsivos */}
      <ProductLightbox
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        images={allImages.length > 0 ? allImages : [product.image]}
        activeImage={activeImage || product.image}
        onSelectImage={setActiveImage}
        productName={product.name}
      />
    </AnimatePresence>
  );
}
