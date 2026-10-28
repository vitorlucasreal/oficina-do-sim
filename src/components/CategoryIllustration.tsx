import React from "react";
import { ArrowRight } from "lucide-react";
import { Category } from "../types";

export type CategoryFrameType =
  | "lembrancinhas"
  | "papelaria"
  | "personalizados-decoracao"
  | "velas-artesanais"
  | "acessorios"
  | "tercos"
  | "porta-aliancas"
  | "topos-de-bolo"
  | "generica";

interface CategoryIllustrationProps {
  key?: React.Key;
  category: Category;
  variantIndex?: number;
  onClick: () => void;
}

/**
 * Normaliza o texto removendo acentos e caracteres especiais para identificação robusta
 */
export function normalizeCategoryText(text: string = ""): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Determina o tipo de ilustração correspondente à categoria com base no nome ou slug
 */
export function getCategoryFrameType(category?: {
  name?: string;
  slug?: string;
  id?: string;
} | null): CategoryFrameType {
  if (!category) return "generica";

  const normName = normalizeCategoryText(category.name || "");
  const normSlug = normalizeCategoryText(category.slug || category.id || "");

  // 1. Velas Artesanais
  if (
    normName.includes("vela") ||
    normSlug.includes("vela") ||
    normName.includes("aromat") ||
    normSlug.includes("aromat")
  ) {
    return "velas-artesanais";
  }

  // 2. Acessórios e Itens da Noiva
  if (
    normName.includes("acessorio") ||
    normSlug.includes("acessorio") ||
    normName.includes("noiva") ||
    normSlug.includes("noiva") ||
    normName.includes("grinalda") ||
    normName.includes("tiara") ||
    normName.includes("pente") ||
    normName.includes("arranjo") ||
    normName.includes("robe") ||
    normName.includes("cabide")
  ) {
    return "acessorios";
  }

  // 3. Porta-alianças e Alianças
  if (
    normName.includes("alianca") ||
    normSlug.includes("alianca") ||
    normName.includes("anel") ||
    normSlug.includes("anel")
  ) {
    return "porta-aliancas";
  }

  // 4. Terços e Religiosos
  if (
    normName.includes("terco") ||
    normSlug.includes("terco") ||
    normName.includes("rosario") ||
    normSlug.includes("rosario") ||
    normName.includes("religios") ||
    normSlug.includes("religios")
  ) {
    return "tercos";
  }

  // 5. Topos de Bolo
  if (
    normName.includes("topo") ||
    normSlug.includes("topo") ||
    normName.includes("bolo") ||
    normSlug.includes("bolo") ||
    normName.includes("noivin")
  ) {
    return "topos-de-bolo";
  }

  // 6. Papelaria e Convites
  if (
    normName.includes("papelaria") ||
    normSlug.includes("papelaria") ||
    normName.includes("convite") ||
    normSlug.includes("convite") ||
    normName.includes("cartao") ||
    normSlug.includes("cartao") ||
    normName.includes("envelope") ||
    normName.includes("menu") ||
    normName.includes("lagrima")
  ) {
    return "papelaria";
  }

  // 7. Lembrancinhas, Kits e Caixas
  if (
    normName.includes("lembranc") ||
    normSlug.includes("lembranc") ||
    normName.includes("kit") ||
    normSlug.includes("kit") ||
    normName.includes("caixa") ||
    normSlug.includes("caixa") ||
    normName.includes("combo") ||
    normName.includes("padrinho") ||
    normSlug.includes("padrinho") ||
    normName.includes("embalagem") ||
    normSlug.includes("embalagem") ||
    normName.includes("sacola")
  ) {
    return "lembrancinhas";
  }

  // 8. Personalizados & Decoração
  if (
    normName.includes("personalizad") ||
    normSlug.includes("personalizad") ||
    normName.includes("decorac") ||
    normSlug.includes("decorac") ||
    normName.includes("presente") ||
    normSlug.includes("presente") ||
    normName.includes("taca") ||
    normSlug.includes("taca") ||
    normName.includes("copo") ||
    normSlug.includes("copo") ||
    normName.includes("mimo") ||
    normName.includes("montagem") ||
    normSlug.includes("montagem") ||
    normName.includes("quadro") ||
    normName.includes("placa")
  ) {
    return "personalizados-decoracao";
  }

  return "generica";
}

/**
 * Ilustrações vetoriais exclusivas em SVG para cada categoria.
 * Traços finos em dourado suave, estética minimalista e acabamento de ateliê premium.
 */
export function CategoryArtworkIcon({
  frameType,
  className = "w-6 h-6 sm:w-7 sm:h-7 stroke-current",
}: {
  frameType: CategoryFrameType;
  className?: string;
}) {
  switch (frameType) {
    // 1. Lembrancinhas: Caixa de lembrança com laço discreto
    case "lembrancinhas":
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Caixa de presente / lembrança refinada */}
          <rect x="5" y="12" width="22" height="15" rx="1.5" strokeWidth="1.3" />
          <rect x="4" y="9" width="24" height="4" rx="1" strokeWidth="1.3" />
          {/* Fita vertical central */}
          <line x1="16" y1="9" x2="16" y2="27" strokeWidth="1.1" />
          {/* Laço geométrico sofisticado e discreto */}
          <circle cx="16" cy="7" r="1.3" fill="currentColor" stroke="none" />
          <path d="M 16,7 C 12,4 8,6 10,8 C 12,9 15,8 16,7 Z" strokeWidth="1" />
          <path d="M 16,7 C 20,4 24,6 22,8 C 20,9 17,8 16,7 Z" strokeWidth="1" />
        </svg>
      );

    // 2. Papelaria: Convite elegante com linhas finas
    case "papelaria":
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Cartão de convite em papelaria fina */}
          <rect x="4" y="6" width="24" height="20" rx="2" strokeWidth="1.3" />
          <path d="M 4,7 L 16,16 L 28,7" strokeWidth="1.1" />
          {/* Raminho botânico decorativo */}
          <path d="M 12,20 C 14,19 18,19 20,20" strokeWidth="0.9" />
          <circle cx="16" cy="19" r="1" fill="currentColor" stroke="none" />
        </svg>
      );

    // 3. Personalizados & Decoração: Objeto decorativo minimalista
    case "personalizados-decoracao":
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Redoma e objeto decorativo sob medida */}
          <path
            d="M 6,24 L 6,18 C 6,11.5 10.5,7 16,7 C 21.5,7 26,11.5 26,18 L 26,24 Z"
            strokeWidth="1.3"
          />
          {/* Puxador da redoma */}
          <circle cx="16" cy="5" r="1.6" strokeWidth="1.2" />
          {/* Base e detalhe floral interno */}
          <line x1="4" y1="25" x2="28" y2="25" strokeWidth="1.3" />
          <path d="M 12,20 C 14,18 18,18 20,20" strokeWidth="1" />
          <circle cx="16" cy="18" r="1" fill="currentColor" stroke="none" />
        </svg>
      );

    // 4. Velas Artesanais: Vela estilizada com chama orgânica e suporte elegante
    case "velas-artesanais":
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Copo/frasco de vidro minimalista */}
          <rect x="8" y="13" width="16" height="15" rx="2" strokeWidth="1.3" />
          <line x1="10" y1="16.5" x2="22" y2="16.5" strokeWidth="0.8" opacity="0.6" />
          {/* Pavio da vela */}
          <line x1="16" y1="13" x2="16" y2="10" strokeWidth="1.1" />
          {/* Chama estilizada com curva orgânica romântica */}
          <path
            d="M 16,3 C 14.3,6.5 13.8,8 14.6,9.8 C 15.2,11 16.8,11 17.4,9.8 C 18.2,8 17.7,6.5 16,3 Z"
            strokeWidth="1.2"
            fill="currentColor"
            fillOpacity="0.15"
          />
          {/* Ponto de luz da chama */}
          <circle cx="16" cy="7.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );

    // 5. Acessórios: Acessório ornamental de noiva (pente/arranjo botânico delicado)
    case "acessorios":
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Arco / base do arranjo de cabelo */}
          <path d="M 5,23 C 10,14 22,14 27,23" strokeWidth="1.3" strokeLinecap="round" />
          {/* Haste central botânica */}
          <line x1="16" y1="15" x2="16" y2="7" strokeWidth="1.1" />
          {/* Folhas estilizadas delicadas */}
          <path
            d="M 16,7 C 14,5 12,6 13,8 C 14,9 15.5,8 16,7 Z"
            strokeWidth="0.9"
            fill="currentColor"
            fillOpacity="0.15"
          />
          <path
            d="M 16,7 C 18,5 20,6 19,8 C 18,9 16.5,8 16,7 Z"
            strokeWidth="0.9"
            fill="currentColor"
            fillOpacity="0.15"
          />
          <path
            d="M 11,18 C 8.5,15 7,17 9,19 Z"
            strokeWidth="0.9"
            fill="currentColor"
            fillOpacity="0.15"
          />
          <path
            d="M 21,18 C 23.5,15 25,17 23,19 Z"
            strokeWidth="0.9"
            fill="currentColor"
            fillOpacity="0.15"
          />
          {/* Pérolas peroladas delicadas */}
          <circle cx="16" cy="11" r="1.1" fill="currentColor" stroke="none" />
          <circle cx="11" cy="19" r="1" fill="currentColor" stroke="none" />
          <circle cx="21" cy="19" r="1" fill="currentColor" stroke="none" />
        </svg>
      );

    // 6. Terços: Contas e cruz delicadas
    case "tercos":
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Rosário em contas delicadas */}
          <path
            d="M 8,13 C 8,8.5 11.5,5 16,5 C 20.5,5 24,8.5 24,13 C 24,16 20,18 16,18.5 C 12,18 8,16 8,13 Z"
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
          {/* Medalha central */}
          <circle cx="16" cy="19.5" r="1.5" strokeWidth="1.1" fill="white" />
          {/* Cruz elegante e respeitosa */}
          <line x1="16" y1="21" x2="16" y2="29" strokeWidth="1.3" />
          <line x1="13" y1="24" x2="19" y2="24" strokeWidth="1.3" />
        </svg>
      );

    // 7. Porta-alianças: Duas alianças entrelaçadas
    case "porta-aliancas":
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Duas alianças de casamento entrelaçadas */}
          <circle cx="12.5" cy="16.5" r="6.5" strokeWidth="1.4" />
          <circle cx="19.5" cy="16.5" r="6.5" strokeWidth="1.4" />
          {/* Segmento de entrelaçamento */}
          <path d="M 15.5,12.5 C 17,13.5 17.5,15 17.5,16.5" strokeWidth="1.5" />
          {/* Ponto de luz solitário no topo */}
          <circle cx="19.5" cy="10" r="0.9" fill="currentColor" stroke="none" />
          <line x1="19.5" y1="8" x2="19.5" y2="9.5" strokeWidth="0.8" />
          <line x1="17.5" y1="10" x2="19" y2="10" strokeWidth="0.8" />
        </svg>
      );

    // 8. Topos de Bolo: Bolo de casamento com topo minimalista
    case "topos-de-bolo":
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Bolo de casamento contemporâneo em camadas */}
          <rect x="5" y="19" width="22" height="9" rx="1.5" strokeWidth="1.3" />
          <rect x="9" y="12" width="14" height="7" rx="1" strokeWidth="1.3" />
          {/* Filete de acabamento */}
          <line x1="5" y1="22" x2="27" y2="22" strokeWidth="0.7" opacity="0.6" />
          {/* Topper refinado com arco e coração minimalista */}
          <path
            d="M 13,8 C 13,5.5 15,4.5 16,6.5 C 17,4.5 19,5.5 19,8 C 19,10 16,11.5 16,11.5 C 16,11.5 13,10 13,8 Z"
            strokeWidth="1.1"
          />
        </svg>
      );

    // 9. Categoria Nova ou Desconhecida: Desenho genérico elegante
    case "generica":
    default:
      return (
        <svg
          viewBox="0 0 32 32"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Guirlanda de louros clássica e refinada */}
          <path
            d="M 16,25 C 10,23 7,17 7,12 C 7,8 10,6 12,6"
            strokeWidth="1.2"
          />
          <path
            d="M 16,25 C 22,23 25,17 25,12 C 25,8 22,6 20,6"
            strokeWidth="1.2"
          />
          <circle cx="16" cy="7" r="1.3" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

/**
 * Miniatura vetorial compacta para uso em tabelas administrativas,
 * formulários e prévias sem necessidade de arquivos rasterizados.
 */
export function CategoryArtworkThumbnail({
  category,
  className = "",
  size = "md",
}: {
  category?: { name?: string; slug?: string; id?: string } | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const frameType = getCategoryFrameType(category);

  const sizeClasses = {
    sm: "w-8 h-8 rounded-lg",
    md: "w-11 h-9 sm:w-12 sm:h-10 rounded-xl",
    lg: "w-16 h-14 rounded-2xl",
  }[size];

  const iconClasses = {
    sm: "w-4 h-4 stroke-current",
    md: "w-5 h-5 stroke-current",
    lg: "w-7 h-7 stroke-current",
  }[size];

  return (
    <div
      className={`bg-gradient-to-br from-offwhite via-white to-pink-light/30 border border-pink-default/20 text-gold-dark flex items-center justify-center shrink-0 shadow-2xs ${sizeClasses} ${className}`}
      title={category?.name || "Arte da Categoria"}
    >
      <CategoryArtworkIcon frameType={frameType} className={iconClasses} />
    </div>
  );
}

/**
 * Card retangular elegante para cada categoria na página inicial,
 * seguindo rigorosamente o design da seção "Como Funciona Nossa Produção".
 */
export default function CategoryIllustration({
  category,
  onClick,
}: CategoryIllustrationProps) {
  const frameType = getCategoryFrameType(category);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label={`Ver produtos da categoria ${category.name}`}
      className="relative p-4 sm:p-5 rounded-2xl bg-offwhite border border-pink-default/20 hover:border-gold-default/45 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-1 flex flex-col items-center justify-between text-center cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-default focus-visible:ring-offset-2 h-full min-h-[175px] sm:min-h-[195px] select-none"
    >
      {/* Caixa de Ícone / Emblema Ilustrado */}
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white border border-pink-default/15 flex items-center justify-center mb-3 sm:mb-3.5 shadow-2xs group-hover:border-gold-default/35 group-hover:shadow-xs group-hover:scale-105 transition-all duration-300 shrink-0 text-gold-dark">
        <CategoryArtworkIcon frameType={frameType} />
      </div>

      {/* Nome da Categoria Centralizado */}
      <div className="flex-1 flex flex-col justify-center my-auto w-full px-1">
        <h3 className="font-serif font-bold text-charcoal text-xs sm:text-sm md:text-base leading-snug group-hover:text-gold-dark transition-colors line-clamp-2">
          {category.name}
        </h3>
      </div>

      {/* Ação Inferior Discreta */}
      <div className="mt-2.5 sm:mt-3 pt-2 sm:pt-2.5 border-t border-pink-default/15 w-full flex items-center justify-center gap-1 text-[9.5px] sm:text-[10px] font-sans font-semibold uppercase tracking-wider text-gold-dark/80 group-hover:text-gold-dark transition-colors shrink-0">
        <span>Ver produtos</span>
        <ArrowRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
      </div>
    </div>
  );
}
