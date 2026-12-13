/**
 * Rola suavemente até uma seção pelo seu ID considerando o cabeçalho
 * (#main-header) apenas quando ele estiver fixo/sticky,
 * aguardando a montagem do elemento após transições de rota (<AnimatePresence>).
 */
export function scrollToSectionBelowHeader(
  sectionId: string,
  options?: { maxWaitMs?: number; extraGapPx?: number }
): () => void {
  const maxWaitMs = options?.maxWaitMs ?? 1200;
  const extraGapPx = options?.extraGapPx ?? 16;
  const startTime = Date.now();
  let cancelled = false;
  let timerId: number | null = null;
  let rafId: number | null = null;

  const performScroll = () => {
    if (cancelled) return;
    const targetEl = document.getElementById(sectionId);
    if (targetEl) {
      rafId = window.requestAnimationFrame(() => {
        if (cancelled) return;
        const headerEl = document.getElementById("main-header");
        const headerPosition = headerEl ? window.getComputedStyle(headerEl).position : "static";
        const headerHeight =
          headerEl && (headerPosition === "sticky" || headerPosition === "fixed")
            ? headerEl.getBoundingClientRect().height
            : 0;
        const computedPaddingTop = parseFloat(window.getComputedStyle(targetEl).paddingTop) || 0;
        const elementTop = targetEl.getBoundingClientRect().top + window.scrollY;

        // Com cabeçalho fixo, posiciona o conteúdo logo abaixo dele. Nas telas
        // de seção, o cabeçalho rola para fora da tela e o conteúdo fica perto do topo.
        const targetY = Math.max(
          0,
          elementTop + computedPaddingTop - headerHeight - extraGapPx
        );

        window.scrollTo({
          top: targetY,
          behavior: "smooth",
        });
      });
      return;
    }

    if (Date.now() - startTime < maxWaitMs) {
      timerId = window.setTimeout(performScroll, 60);
    }
  };

  // Aguarda um frame inicial para permitir o início da troca de view
  timerId = window.setTimeout(performScroll, 40);

  return () => {
    cancelled = true;
    if (timerId !== null) window.clearTimeout(timerId);
    if (rafId !== null) window.cancelAnimationFrame(rafId);
  };
}
