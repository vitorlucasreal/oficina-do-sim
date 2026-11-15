import React from "react";
import { Category } from "../types";
import CategoryIllustration from "./CategoryIllustration";

interface CloudCategoryBalloonProps {
  key?: React.Key;
  category: Category;
  variantIndex?: number;
  onClick: () => void;
}

/**
 * Componente retrocompatível que renderiza as molduras vetoriais exclusivas
 * de cada categoria (CategoryIllustration).
 */
export default function CloudCategoryBalloon(props: CloudCategoryBalloonProps) {
  return <CategoryIllustration {...props} />;
}

