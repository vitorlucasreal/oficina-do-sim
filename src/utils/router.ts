/**
 * Routing utility for Oficina do Sim SPA
 * Maps between browser URL paths and internal application views
 * without external router libraries, supporting HTML5 History API and direct URL access.
 */

export type AppView =
  | "home"
  | "shop"
  | "quem-somos"
  | "kit-builder"
  | "calculator"
  | "minha-conta"
  | "admin";

export function pathToView(pathname: string): AppView {
  if (!pathname) return "home";
  const clean = pathname.replace(/^\/+|\/+$/g, "").toLowerCase();

  if (!clean || clean === "home" || clean === "inicio") {
    return "home";
  }
  if (clean === "loja" || clean === "shop" || clean === "produtos" || clean === "catalogo") {
    return "shop";
  }
  if (clean === "quem-somos" || clean === "sobre" || clean === "nossa-historia") {
    return "quem-somos";
  }
  if (clean === "minha-conta" || clean === "conta" || clean === "perfil") {
    return "minha-conta";
  }
  if (clean === "admin" || clean === "painel") {
    return "admin";
  }
  if (clean === "monte-seu-kit" || clean === "kit-builder") {
    return "kit-builder";
  }
  if (clean === "calculadora" || clean === "calculator") {
    return "calculator";
  }

  return "home";
}

export function viewToPath(view: string): string {
  switch (view) {
    case "shop":
      return "/loja";
    case "quem-somos":
      return "/quem-somos";
    case "minha-conta":
      return "/minha-conta";
    case "admin":
      return "/admin";
    case "kit-builder":
      return "/monte-seu-kit";
    case "calculator":
      return "/calculadora";
    case "home":
    default:
      return "/";
  }
}
