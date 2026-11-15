import React, { useState, useEffect, useRef, TouchEvent, MouseEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Maximize2,
} from "lucide-react";

interface ProductLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  images: string[];
  activeImage: string;
  onSelectImage: (img: string) => void;
  productName: string;
}

export default function ProductLightbox({
  isOpen,
  onClose,
  images,
  activeImage,
  onSelectImage,
  productName,
}: ProductLightboxProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const initialTouchDistanceRef = useRef<number | null>(null);
  const initialScaleRef = useRef(1);

  // Reset scale and position whenever active image changes or lightbox opens
  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
  }, [isOpen, activeImage]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === "ArrowRight") {
        handleNext();
      } else if (e.key === "+" || e.key === "=") {
        handleZoomIn();
      } else if (e.key === "-") {
        handleZoomOut();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, images, activeImage, scale]);

  if (!isOpen) return null;

  const currentIndex = images.indexOf(activeImage);
  const safeIndex = currentIndex === -1 ? 0 : currentIndex;

  const handlePrev = () => {
    if (images.length <= 1) return;
    const prev = safeIndex <= 0 ? images.length - 1 : safeIndex - 1;
    onSelectImage(images[prev]);
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleNext = () => {
    if (images.length <= 1) return;
    const next = safeIndex >= images.length - 1 ? 0 : safeIndex + 1;
    onSelectImage(images[next]);
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.5, 3));
  };

  const handleZoomOut = () => {
    setScale((prev) => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleToggleZoom = () => {
    if (scale > 1) {
      handleResetZoom();
    } else {
      setScale(2);
    }
  };

  // Dragging support for desktop mouse
  const handleMouseDown = (e: MouseEvent) => {
    if (scale <= 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || scale <= 1) return;
    setPosition({
      x: e.clientX - dragStartRef.current.x,
      y: e.clientY - dragStartRef.current.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Pinch-to-zoom support for mobile touch
  const getTouchDistance = (touches: TouchList | React.TouchList): number => {
    return Math.hypot(
      touches[0].clientX - touches[1].clientX,
      touches[0].clientY - touches[1].clientY
    );
  };

  const handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 2) {
      initialTouchDistanceRef.current = getTouchDistance(e.touches);
      initialScaleRef.current = scale;
    } else if (e.touches.length === 1 && scale > 1) {
      setIsDragging(true);
      dragStartRef.current = {
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      };
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (e.touches.length === 2 && initialTouchDistanceRef.current !== null) {
      const currentDistance = getTouchDistance(e.touches);
      const ratio = currentDistance / initialTouchDistanceRef.current;
      const newScale = Math.min(Math.max(initialScaleRef.current * ratio, 1), 3.5);
      setScale(newScale);
      if (newScale === 1) setPosition({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && isDragging && scale > 1) {
      setPosition({
        x: e.touches[0].clientX - dragStartRef.current.x,
        y: e.touches[0].clientY - dragStartRef.current.y,
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    initialTouchDistanceRef.current = null;
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-charcoal/95 backdrop-blur-md text-white select-none overflow-hidden"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {/* Top Control Bar */}
        <div className="w-full max-w-6xl mx-auto px-4 py-3 sm:py-4 flex items-center justify-between z-20">
          <div className="flex items-center gap-3 min-w-0 pr-4">
            <span className="font-serif text-sm sm:text-base font-bold text-gold-light truncate max-w-[200px] sm:max-w-md">
              {productName}
            </span>
            {images.length > 1 && (
              <span className="text-[11px] font-semibold bg-white/10 px-2.5 py-0.5 rounded-full text-gray-300 shrink-0">
                {safeIndex + 1} de {images.length}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Zoom Controls Pill */}
            <div className="flex items-center bg-white/10 backdrop-blur-md rounded-full border border-white/15 p-1 gap-1">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={scale <= 1}
                className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
                title="Diminuir Zoom (-)"
                aria-label="Diminuir Zoom"
              >
                <ZoomOut size={16} />
              </button>

              <button
                type="button"
                onClick={handleResetZoom}
                className="px-2 h-8 rounded-full hover:bg-white/20 flex items-center justify-center text-[11px] font-bold font-mono transition-colors cursor-pointer"
                title="Redefinir Zoom (100%)"
                aria-label="Redefinir Zoom"
              >
                {Math.round(scale * 100)}%
              </button>

              <button
                type="button"
                onClick={handleZoomIn}
                disabled={scale >= 3}
                className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors disabled:opacity-40 cursor-pointer"
                title="Aumentar Zoom (+)"
                aria-label="Aumentar Zoom"
              >
                <ZoomIn size={16} />
              </button>

              {scale > 1 && (
                <button
                  type="button"
                  onClick={handleResetZoom}
                  className="w-8 h-8 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer text-gold-light"
                  title="Restaurar tamanho padrão"
                >
                  <RotateCcw size={14} />
                </button>
              )}
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer border border-white/15"
              title="Fechar (Esc)"
              aria-label="Fechar visualizador"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Main Image Stage */}
        <div
          className="relative flex-1 w-full flex items-center justify-center overflow-hidden p-2 sm:p-6"
          onClick={(e) => {
            // Close if clicking outside the image and zoom is at 1x
            if (e.target === e.currentTarget && scale === 1) {
              onClose();
            }
          }}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Gallery Prev Button */}
          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-charcoal/60 hover:bg-charcoal/90 text-white border border-white/20 shadow-xl flex items-center justify-center transition-all cursor-pointer backdrop-blur-md"
              aria-label="Imagem anterior"
              title="Imagem anterior"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          {/* Active Image with Contain Framing and Zoom/Pan transforms */}
          <div
            className={`transition-transform duration-75 flex items-center justify-center max-w-full max-h-full ${
              scale > 1
                ? isDragging
                  ? "cursor-grabbing"
                  : "cursor-grab"
                : "cursor-zoom-in"
            }`}
            style={{
              transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`,
              transformOrigin: "center center",
            }}
            onDoubleClick={handleToggleZoom}
          >
            <img
              src={activeImage}
              alt={productName}
              referrerPolicy="no-referrer"
              className="max-h-[76vh] max-w-[92vw] sm:max-h-[82vh] sm:max-w-[85vw] object-contain rounded-xl shadow-2xl pointer-events-none bg-white/5 border border-white/10"
              draggable={false}
            />
          </div>

          {/* Gallery Next Button */}
          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-charcoal/60 hover:bg-charcoal/90 text-white border border-white/20 shadow-xl flex items-center justify-center transition-all cursor-pointer backdrop-blur-md"
              aria-label="Próxima imagem"
              title="Próxima imagem"
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>

        {/* Bottom Thumbnails Strip (if multiple images) & Help notice */}
        <div className="w-full max-w-4xl mx-auto px-4 py-3 flex flex-col items-center gap-2 z-20">
          {images.length > 1 && (
            <div
              className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 no-scrollbar scrollbar-none"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {images.map((img, idx) => {
                const isSelected = img === activeImage;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onSelectImage(img);
                      setScale(1);
                      setPosition({ x: 0, y: 0 });
                    }}
                    className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer bg-black/40 ${
                      isSelected
                        ? "border-gold-default ring-2 ring-gold-light/40 scale-105"
                        : "border-white/20 hover:border-white/50 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </button>
                );
              })}
            </div>
          )}

          <p className="text-[10px] sm:text-xs text-gray-400 text-center">
            Toque duas vezes ou use os botões para ampliar &bull; Arraste para navegar pelos detalhes
          </p>
        </div>
      </div>
    </AnimatePresence>
  );
}
