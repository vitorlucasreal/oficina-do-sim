import { useState, useEffect, useCallback, useMemo } from "react";
import { Quote, QuoteStatus } from "../types";
import { getAdminQuotes, updateQuoteStatus as serviceUpdateQuoteStatus } from "../services/quoteService";

export function useQuotes() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuotes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { quotes: data, error: err } = await getAdminQuotes();
      if (err) {
        setError(err);
        setQuotes([]);
      } else {
        setQuotes(data);
      }
    } catch (e: any) {
      setError(e.message || "Erro ao carregar orçamentos.");
      setQuotes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuotes();
  }, [fetchQuotes]);

  const updateStatus = async (
    quoteId: string,
    newStatus: QuoteStatus,
    notes: string = "",
    changedBy: string = "Administrador"
  ): Promise<{ success: boolean; quote?: Quote; error?: string }> => {
    const res = await serviceUpdateQuoteStatus(quoteId, newStatus, notes, changedBy);
    if (res.success && res.quote) {
      await fetchQuotes();
      return { success: true, quote: res.quote };
    }
    return { success: false, error: res.error || "Falha ao registrar a alteração de status no banco de dados." };
  };

  // Indicadores simples calculados
  const metrics = useMemo(() => {
    const totalQuotes = quotes.length;
    const pendingQuotes = quotes.filter((q) => q.status === "Aguardando confirmação").length;
    const confirmedQuotes = quotes.filter((q) => q.status === "Confirmado").length;
    const inProductionQuotes = quotes.filter((q) => q.status === "Em produção").length;
    const completedQuotes = quotes.filter((q) => q.status === "Concluído").length;
    const notConvertedQuotes = quotes.filter((q) => q.status === "Não convertido").length;
    const cancelledQuotes = quotes.filter((q) => q.status === "Cancelado").length;

    const totalEstimatedAmount = quotes.reduce((acc, curr) => acc + curr.total, 0);

    return {
      totalQuotes,
      pendingQuotes,
      confirmedQuotes,
      inProductionQuotes,
      completedQuotes,
      notConvertedQuotes,
      cancelledQuotes,
      totalEstimatedAmount,
    };
  }, [quotes]);

  return {
    quotes,
    loading,
    error,
    metrics,
    refetch: fetchQuotes,
    updateStatus,
  };
}
