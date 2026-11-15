import React, { useState, useMemo } from "react";
import {
  FileText,
  Search,
  Filter,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  RotateCcw,
  Eye,
  X,
  Phone,
  Mail,
  MapPin,
  Package,
  Sparkles,
  ArrowRight,
  Receipt,
  MessageCircle,
  AlertCircle,
  Loader2,
  Check,
  ChevronRight,
} from "lucide-react";
import { useQuotes } from "../../hooks/useQuotes";
import { Quote, QuoteStatus } from "../../types";

const ALL_STATUSES: QuoteStatus[] = [
  "Aguardando confirmação",
  "Confirmado",
  "Em produção",
  "Concluído",
  "Não convertido",
  "Cancelado",
];

export default function QuotesManager() {
  const { quotes, loading, error, metrics, refetch, updateStatus } = useQuotes();

  // Estados de busca e filtros
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [periodFilter, setPeriodFilter] = useState<string>("all");

  // Modal de Detalhes
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);

  // Estado de alteração manual de status dentro do modal
  const [newStatus, setNewStatus] = useState<QuoteStatus | "">("");
  const [statusNotes, setStatusNotes] = useState("");
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Abrir modal e sincronizar status selecionado
  const handleOpenDetails = (quote: Quote) => {
    setSelectedQuote(quote);
    setNewStatus(quote.status);
    setStatusNotes("");
    setStatusFeedback(null);
  };

  const handleCloseDetails = () => {
    setSelectedQuote(null);
    setNewStatus("");
    setStatusNotes("");
    setStatusFeedback(null);
  };

  // Filtragem e ordenação (mais recentes para mais antigos)
  const filteredQuotes = useMemo(() => {
    let result = [...quotes];

    // 1. Busca por número do orçamento ou nome do cliente
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (item) =>
          item.quoteNumber.toLowerCase().includes(q) ||
          item.customerName.toLowerCase().includes(q) ||
          (item.customerPhone && item.customerPhone.includes(q)) ||
          (item.customerEmail && item.customerEmail.toLowerCase().includes(q))
      );
    }

    // 2. Filtro por status
    if (statusFilter !== "all") {
      result = result.filter((item) => item.status === statusFilter);
    }

    // 3. Filtro por período
    if (periodFilter !== "all") {
      const now = new Date();
      result = result.filter((item) => {
        const itemDate = new Date(item.createdAt);
        if (periodFilter === "today") {
          return (
            itemDate.getDate() === now.getDate() &&
            itemDate.getMonth() === now.getMonth() &&
            itemDate.getFullYear() === now.getFullYear()
          );
        }
        if (periodFilter === "7days") {
          const diffDays = (now.getTime() - itemDate.getTime()) / (1000 * 3600 * 24);
          return diffDays <= 7;
        }
        if (periodFilter === "30days") {
          const diffDays = (now.getTime() - itemDate.getTime()) / (1000 * 3600 * 24);
          return diffDays <= 30;
        }
        if (periodFilter === "thisMonth") {
          return (
            itemDate.getMonth() === now.getMonth() &&
            itemDate.getFullYear() === now.getFullYear()
          );
        }
        return true;
      });
    }

    // 4. Ordenação rigorosa: mais recentes para os mais antigos
    result.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return result;
  }, [quotes, search, statusFilter, periodFilter]);

  // Função para executar a alteração manual de status
  const handleSaveStatus = async () => {
    if (!selectedQuote || !newStatus) return;
    setIsUpdatingStatus(true);
    setStatusFeedback(null);

    const res = await updateStatus(
      selectedQuote.id,
      newStatus,
      statusNotes,
      "Administrador"
    );

    setIsUpdatingStatus(false);
    if (res.success && res.quote) {
      setStatusFeedback({
        type: "success",
        message: `Status atualizado para "${newStatus}" com sucesso no banco de dados!`,
      });
      // Atualizar o modal selecionado exclusivamente com a confirmação remota
      setSelectedQuote(res.quote);
      setStatusNotes("");
    } else {
      setStatusFeedback({
        type: "error",
        message: res.error || "Não foi possível atualizar o status no banco de dados.",
      });
      // Mantém o status original inalterado caso a gravação remota tenha falhado
    }
  };

  // Cores semânticas suaves para os status
  const getStatusBadgeClass = (status: QuoteStatus) => {
    switch (status) {
      case "Aguardando confirmação":
        return "bg-amber-50 text-amber-800 border-amber-200/80";
      case "Confirmado":
        return "bg-emerald-50 text-emerald-800 border-emerald-200/80";
      case "Em produção":
        return "bg-blue-50 text-blue-800 border-blue-200/80";
      case "Concluído":
        return "bg-purple-50 text-purple-800 border-purple-200/80";
      case "Não convertido":
        return "bg-stone-100 text-stone-700 border-stone-200/80";
      case "Cancelado":
        return "bg-rose-50 text-rose-700 border-rose-200/80";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  // Formatação amigável de data e hora pt-BR
  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(date);
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-pink-default/20 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-gold-light/40 text-gold-dark">
              <FileText size={20} />
            </span>
            <h1 className="font-serif text-2xl font-bold text-charcoal">Orçamentos</h1>
          </div>
          <p className="text-xs sm:text-sm text-charcoal/65 mt-1">
            Registro automático de orçamentos gerados pelos clientes na finalização da sacola.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-charcoal/75 hover:text-charcoal bg-offwhite hover:bg-pink-light/40 border border-pink-default/20 rounded-xl transition-all cursor-pointer disabled:opacity-50"
          title="Atualizar listagem"
        >
          <RotateCcw size={14} className={loading ? "animate-spin" : ""} />
          <span>Atualizar</span>
        </button>
      </div>

      {/* 5. Indicadores Simples no Topo */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
        {/* Total de Orçamentos */}
        <div className="bg-white p-4 rounded-2xl border border-pink-default/20 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-charcoal/60">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total</span>
            <FileText size={16} className="text-gold-default" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-charcoal">{metrics.totalQuotes}</span>
            <span className="text-[10px] text-charcoal/50 block mt-0.5">gerados pelo site</span>
          </div>
        </div>

        {/* Aguardando Confirmação */}
        <div className="bg-white p-4 rounded-2xl border border-amber-200/60 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-[11px] font-bold uppercase tracking-wider">Aguardando</span>
            <Clock size={16} className="text-amber-600" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-amber-900">{metrics.pendingQuotes}</span>
            <span className="text-[10px] text-amber-700/70 block mt-0.5">novas solicitações</span>
          </div>
        </div>

        {/* Confirmados */}
        <div className="bg-white p-4 rounded-2xl border border-emerald-200/60 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-700">
            <span className="text-[11px] font-bold uppercase tracking-wider">Confirmados</span>
            <CheckCircle2 size={16} className="text-emerald-600" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-emerald-900">{metrics.confirmedQuotes}</span>
            <span className="text-[10px] text-emerald-700/70 block mt-0.5">negociações fechadas</span>
          </div>
        </div>

        {/* Não Convertidos */}
        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-600">
            <span className="text-[11px] font-bold uppercase tracking-wider">Não Convertidos</span>
            <XCircle size={16} className="text-stone-500" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-stone-800">{metrics.notConvertedQuotes}</span>
            <span className="text-[10px] text-stone-500 block mt-0.5">não finalizados</span>
          </div>
        </div>

        {/* Valor Total dos Orçamentos Gerados */}
        <div className="col-span-2 md:col-span-1 bg-gradient-to-br from-gold-light/30 to-pink-light/20 p-4 rounded-2xl border border-gold-default/30 shadow-2xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-gold-dark">
            <span className="text-[11px] font-bold uppercase tracking-wider">Valor Gerado</span>
            <Receipt size={16} className="text-gold-dark" />
          </div>
          <div className="mt-2">
            <span className="text-lg sm:text-xl font-bold text-charcoal block">
              R$ {metrics.totalEstimatedAmount.toFixed(2)}
            </span>
            <span className="text-[9.5px] text-charcoal/60 leading-tight block mt-1 italic">
              *Propostas geradas. Não representa faturamento realizado.
            </span>
          </div>
        </div>
      </div>

      {/* Barra de Filtros e Pesquisa */}
      <div className="bg-white p-4 rounded-2xl border border-pink-default/20 shadow-2xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Campo de Busca */}
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40" />
          <input
            type="text"
            placeholder="Buscar por número (#ORC-...) ou nome do cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-offwhite/60 border border-pink-default/20 rounded-xl text-xs sm:text-sm text-charcoal placeholder:text-charcoal/45 focus:outline-none focus:border-gold-default transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/40 hover:text-charcoal p-1 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filtros Dropdown */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Filtro por Status */}
          <div className="flex items-center gap-1.5 bg-offwhite/60 px-3 py-1.5 rounded-xl border border-pink-default/20 text-xs flex-1 sm:flex-initial">
            <Filter size={14} className="text-charcoal/50 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent border-none outline-none text-xs font-semibold text-charcoal cursor-pointer w-full"
            >
              <option value="all">Todos os Status</option>
              {ALL_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro por Período */}
          <div className="flex items-center gap-1.5 bg-offwhite/60 px-3 py-1.5 rounded-xl border border-pink-default/20 text-xs flex-1 sm:flex-initial">
            <Calendar size={14} className="text-charcoal/50 shrink-0" />
            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="bg-transparent border-none outline-none text-xs font-semibold text-charcoal cursor-pointer w-full"
            >
              <option value="all">Todo o período</option>
              <option value="today">Hoje</option>
              <option value="7days">Últimos 7 dias</option>
              <option value="30days">Últimos 30 dias</option>
              <option value="thisMonth">Este mês</option>
            </select>
          </div>
        </div>
      </div>

      {/* Alerta de Erro de Conexão com o Supabase */}
      {error && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-2xl flex items-start gap-3 text-red-800 text-xs sm:text-sm animate-in fade-in">
          <AlertCircle size={20} className="text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-1">
            <strong className="block font-bold">Não foi possível carregar os orçamentos do banco de dados:</strong>
            <p className="font-mono text-xs text-red-700 bg-red-100/60 p-2 rounded-lg">{error}</p>
            <p className="text-xs text-red-700/80">
              Verifique se a migration <code>20261030_quotes_module.sql</code> foi executada no Supabase e se as credenciais de acesso continuam ativas.
            </p>
            <button
              onClick={() => refetch()}
              className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-800 font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Tentar reconectar</span>
            </button>
          </div>
        </div>
      )}

      {/* Listagem de Orçamentos */}
      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-pink-default/20 text-center flex flex-col items-center justify-center space-y-3">
          <Loader2 size={32} className="animate-spin text-gold-default" />
          <p className="text-xs sm:text-sm text-charcoal/60">Carregando orçamentos...</p>
        </div>
      ) : filteredQuotes.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-pink-default/20 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-pink-light/60 flex items-center justify-center mx-auto text-charcoal/50">
            <FileText size={22} />
          </div>
          <h3 className="font-serif text-lg font-bold text-charcoal">Nenhum orçamento encontrado</h3>
          <p className="text-xs text-charcoal/60 max-w-md mx-auto">
            {search || statusFilter !== "all" || periodFilter !== "all"
              ? "Tente ajustar os filtros ou o termo de busca para visualizar outros registros."
              : "Assim que um cliente clicar em 'Orçar tudo no WhatsApp' na sacola, o registro aparecerá automaticamente aqui."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-pink-default/20 shadow-2xs overflow-hidden">
          {/* Tabela Desktop */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-offwhite/80 border-b border-pink-default/20 text-charcoal/60 uppercase tracking-wider text-[10px] font-bold">
                  <th className="py-3.5 px-4">Número</th>
                  <th className="py-3.5 px-4">Cliente</th>
                  <th className="py-3.5 px-4">Data e Hora</th>
                  <th className="py-3.5 px-4">Itens</th>
                  <th className="py-3.5 px-4">Valor Total</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-pink-default/15 text-charcoal">
                {filteredQuotes.map((quote) => (
                  <tr
                    key={quote.id}
                    className="hover:bg-pink-light/20 transition-colors cursor-pointer group"
                    onClick={() => handleOpenDetails(quote)}
                  >
                    {/* Número */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-bold text-gold-dark group-hover:text-charcoal transition-colors">
                        #{quote.quoteNumber}
                      </span>
                    </td>

                    {/* Cliente */}
                    <td className="py-3.5 px-4">
                      <div>
                        <strong className="block font-semibold text-charcoal">
                          {quote.customerName}
                        </strong>
                        <span className="text-[11px] text-charcoal/60 block">
                          {quote.customerPhone}
                        </span>
                      </div>
                    </td>

                    {/* Data */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-charcoal/70">
                      {formatDate(quote.createdAt)}
                    </td>

                    {/* Itens */}
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-charcoal/80 bg-offwhite px-2.5 py-1 rounded-lg border border-pink-default/15">
                        <Package size={12} className="text-gold-dark" />
                        {quote.items.reduce((s, i) => s + i.quantity, 0)}{" "}
                        {quote.items.reduce((s, i) => s + i.quantity, 0) === 1 ? "item" : "itens"}
                      </span>
                    </td>

                    {/* Valor Total */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <strong className="font-serif text-sm font-bold text-gold-dark">
                        R$ {quote.total.toFixed(2)}
                      </strong>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10.5px] font-bold border ${getStatusBadgeClass(
                          quote.status
                        )}`}
                      >
                        {quote.status}
                      </span>
                    </td>

                    {/* Ação */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDetails(quote);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-gold-dark hover:text-white bg-gold-light/40 hover:bg-gold-default transition-all cursor-pointer shadow-2xs"
                      >
                        <Eye size={13} />
                        <span>Ver detalhes</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards Mobile / Tablet */}
          <div className="lg:hidden divide-y divide-pink-default/15">
            {filteredQuotes.map((quote) => (
              <div
                key={quote.id}
                onClick={() => handleOpenDetails(quote)}
                className="p-4 space-y-3 hover:bg-pink-light/20 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-gold-dark text-sm">
                    #{quote.quoteNumber}
                  </span>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(
                      quote.status
                    )}`}
                  >
                    {quote.status}
                  </span>
                </div>

                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h4 className="font-semibold text-sm text-charcoal">{quote.customerName}</h4>
                    <p className="text-xs text-charcoal/60">{quote.customerPhone}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-serif text-base font-bold text-gold-dark block">
                      R$ {quote.total.toFixed(2)}
                    </span>
                    <span className="text-[10px] text-charcoal/50">
                      {quote.items.reduce((s, i) => s + i.quantity, 0)} itens
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-[11px] text-charcoal/55 border-t border-pink-default/10">
                  <span>{formatDate(quote.createdAt)}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-gold-dark">
                    <span>Ver detalhes</span>
                    <ChevronRight size={13} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal de Detalhes do Orçamento */}
      {selectedQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-charcoal/60 backdrop-blur-xs overflow-y-auto">
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-pink-default/20 overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-auto text-left"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-6 border-b border-pink-default/20 flex items-center justify-between bg-offwhite shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-serif font-bold text-lg sm:text-xl text-charcoal">
                    Orçamento #{selectedQuote.quoteNumber}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeClass(
                      selectedQuote.status
                    )}`}
                  >
                    {selectedQuote.status}
                  </span>
                </div>
                <span className="text-[11px] text-charcoal/60 block mt-0.5">
                  Gerado em {formatDate(selectedQuote.createdAt)}
                </span>
              </div>

              <button
                onClick={handleCloseDetails}
                className="p-2 text-charcoal/50 hover:text-charcoal hover:bg-pink-light/40 rounded-full transition-colors cursor-pointer"
                aria-label="Fechar modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body - Scrollable */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-xs sm:text-sm">
              {/* Alerta de Feedback de alteração de status */}
              {statusFeedback && (
                <div
                  className={`p-3 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
                    statusFeedback.type === "success"
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-rose-50 text-rose-800 border-rose-200"
                  }`}
                >
                  {statusFeedback.type === "success" ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <AlertCircle size={16} />
                  )}
                  <span>{statusFeedback.message}</span>
                </div>
              )}

              {/* Bloco 1: Alteração Manual de Status pelo Administrador */}
              <div className="bg-offwhite/80 p-4 rounded-2xl border border-pink-default/20 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif font-bold text-sm text-charcoal flex items-center gap-1.5">
                    <Sparkles size={14} className="text-gold-dark" />
                    <span>Gerenciar Status do Orçamento</span>
                  </h3>
                  <span className="text-[10px] text-charcoal/50 uppercase tracking-wider font-semibold">
                    Ação Administrativa
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="text-[11px] text-charcoal/70 font-semibold block mb-1">
                      Novo Status:
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as QuoteStatus)}
                      className="w-full bg-white px-3 py-2 border border-pink-default/25 rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-gold-default"
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] text-charcoal/70 font-semibold block mb-1">
                      Observação / Motivo (opcional):
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Cliente aprovou no WhatsApp"
                      value={statusNotes}
                      onChange={(e) => setStatusNotes(e.target.value)}
                      className="w-full bg-white px-3 py-2 border border-pink-default/25 rounded-xl text-xs text-charcoal focus:outline-none focus:border-gold-default"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleSaveStatus}
                    disabled={isUpdatingStatus || newStatus === selectedQuote.status}
                    className="flex items-center gap-1.5 px-4 py-2 bg-gold-default hover:bg-gold-dark text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isUpdatingStatus ? (
                      <>
                        <Loader2 size={13} className="animate-spin" />
                        <span>Salvando...</span>
                      </>
                    ) : (
                      <>
                        <Check size={13} />
                        <span>Atualizar Status</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Bloco 2: Dados do Cliente */}
              <div className="space-y-2">
                <h3 className="font-serif font-bold text-sm text-charcoal border-b border-pink-default/15 pb-1">
                  Dados do Cliente
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="bg-white p-3 rounded-xl border border-pink-default/15 space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-charcoal/50 font-bold block">
                      Nome Completo
                    </span>
                    <strong className="text-charcoal block">{selectedQuote.customerName}</strong>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-pink-default/15 space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-charcoal/50 font-bold block">
                      WhatsApp / Telefone
                    </span>
                    <div className="flex items-center justify-between">
                      <strong className="text-charcoal">{selectedQuote.customerPhone}</strong>
                      <a
                        href={`https://wa.me/55${selectedQuote.customerPhone.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors"
                      >
                        <MessageCircle size={13} />
                        <span>Conversar</span>
                      </a>
                    </div>
                  </div>

                  {selectedQuote.customerEmail && (
                    <div className="sm:col-span-2 bg-white p-3 rounded-xl border border-pink-default/15 space-y-1">
                      <span className="text-[10px] uppercase tracking-wider text-charcoal/50 font-bold block">
                        E-mail
                      </span>
                      <a
                        href={`mailto:${selectedQuote.customerEmail}`}
                        className="text-gold-dark hover:underline font-semibold block"
                      >
                        {selectedQuote.customerEmail}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Bloco 3: Endereço de Entrega */}
              <div className="space-y-2">
                <h3 className="font-serif font-bold text-sm text-charcoal border-b border-pink-default/15 pb-1 flex items-center gap-1.5">
                  <MapPin size={14} className="text-gold-dark" />
                  <span>Endereço de Entrega</span>
                </h3>
                <div className="bg-offwhite/50 p-3.5 rounded-xl border border-pink-default/15 text-xs text-charcoal space-y-1 leading-relaxed">
                  <p>
                    <strong>Logradouro:</strong> {selectedQuote.shippingAddress.street},{" "}
                    {selectedQuote.shippingAddress.houseNumber}
                    {selectedQuote.shippingAddress.complement && ` (${selectedQuote.shippingAddress.complement})`}
                  </p>
                  <p>
                    <strong>Bairro:</strong> {selectedQuote.shippingAddress.neighborhood}
                  </p>
                  <p>
                    <strong>Cidade / UF:</strong> {selectedQuote.shippingAddress.city} -{" "}
                    {selectedQuote.shippingAddress.state}
                  </p>
                  <p>
                    <strong>CEP:</strong> {selectedQuote.shippingAddress.cep}
                  </p>
                  {selectedQuote.shippingAddress.reference && (
                    <p className="pt-1 border-t border-pink-default/10 text-charcoal/70">
                      <strong>Referência:</strong> {selectedQuote.shippingAddress.reference}
                    </p>
                  )}
                </div>
              </div>

              {/* Bloco 4: Fotografia dos Produtos no Momento do Orçamento */}
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-pink-default/15 pb-1">
                  <h3 className="font-serif font-bold text-sm text-charcoal flex items-center gap-1.5">
                    <Package size={14} className="text-gold-dark" />
                    <span>Produtos Selecionados (Fotografia Imutável)</span>
                  </h3>
                  <span className="text-[10px] text-charcoal/50">
                    {selectedQuote.items.length} {selectedQuote.items.length === 1 ? "produto" : "produtos"}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {selectedQuote.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white rounded-xl border border-pink-default/15 space-y-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="font-serif font-bold text-charcoal text-xs sm:text-sm leading-snug">
                            {item.productName}
                          </h4>
                          <span className="text-[10.5px] text-charcoal/50 block">
                            Cód: {item.productId || "Personalizado"} &bull; {item.quantity}{" "}
                            {item.quantity > 1 ? "unidades" : "unidade"} &times; R${" "}
                            {item.unitPrice.toFixed(2)}
                          </span>
                        </div>
                        <span className="font-serif font-bold text-gold-dark text-xs sm:text-sm shrink-0">
                          R$ {item.totalPrice.toFixed(2)}
                        </span>
                      </div>

                      {/* Personalizações e Observações */}
                      {(item.customizations || item.observations) && (
                        <div className="bg-pink-light/30 p-2.5 rounded-lg border border-pink-default/20 text-[11px] text-charcoal/80 space-y-1">
                          <span className="text-[9.5px] uppercase tracking-wider text-gold-dark font-bold block">
                            Personalização do Item:
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {item.customizations?.name && (
                              <span className="bg-white/80 px-2 py-0.5 rounded border border-pink-default/15">
                                <strong>Nome:</strong> {item.customizations.name}
                              </span>
                            )}
                            {item.customizations?.date && (
                              <span className="bg-white/80 px-2 py-0.5 rounded border border-pink-default/15">
                                <strong>Data:</strong> {item.customizations.date}
                              </span>
                            )}
                            {item.customizations?.color && (
                              <span className="bg-white/80 px-2 py-0.5 rounded border border-pink-default/15">
                                <strong>Cor:</strong> {item.customizations.color}
                              </span>
                            )}
                            {item.customizations?.message && (
                              <span className="bg-white/80 px-2 py-0.5 rounded border border-pink-default/15">
                                <strong>Mensagem:</strong> "{item.customizations.message}"
                              </span>
                            )}
                          </div>
                          {(item.customizations?.observations || item.observations) && (
                            <p className="pt-1 text-charcoal/70 italic">
                              <strong>Obs:</strong>{" "}
                              {item.customizations?.observations || item.observations}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Bloco 5: Resumo Financeiro */}
              <div className="bg-offwhite p-4 rounded-2xl border border-pink-default/20 space-y-2 text-xs">
                <div className="flex justify-between text-charcoal/75">
                  <span>Subtotal dos Produtos:</span>
                  <span>R$ {selectedQuote.subtotal.toFixed(2)}</span>
                </div>
                {selectedQuote.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Desconto Aplicado:</span>
                    <span>- R$ {selectedQuote.discount.toFixed(2)}</span>
                  </div>
                )}
                {selectedQuote.shippingCost > 0 && (
                  <div className="flex justify-between text-charcoal/75">
                    <span>Frete:</span>
                    <span>R$ {selectedQuote.shippingCost.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-pink-default/15 font-bold text-sm sm:text-base text-charcoal">
                  <span>Valor Total Estimado:</span>
                  <span className="font-serif text-lg sm:text-xl text-gold-dark">
                    R$ {selectedQuote.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Bloco 6: Histórico de Alterações de Status */}
              <div className="space-y-2">
                <h3 className="font-serif font-bold text-sm text-charcoal border-b border-pink-default/15 pb-1 flex items-center gap-1.5">
                  <Clock size={14} className="text-gold-dark" />
                  <span>Histórico de Alterações de Status</span>
                </h3>

                {selectedQuote.statusHistory.length === 0 ? (
                  <p className="text-xs text-charcoal/50 italic">Nenhum evento registrado.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedQuote.statusHistory.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 bg-white rounded-xl border border-pink-default/15 text-[11px] flex items-start gap-2.5"
                      >
                        <div className="w-2 h-2 rounded-full bg-gold-default mt-1.5 shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="font-bold text-charcoal">
                              Status alterado para "{item.status}"
                            </span>
                            <span className="text-[10px] text-charcoal/50">
                              {formatDate(item.changedAt)}
                            </span>
                          </div>
                          <span className="text-[10px] text-charcoal/60 block mt-0.5">
                            Autor: {item.changedBy || "Sistema"}
                          </span>
                          {item.notes && (
                            <p className="text-charcoal/75 mt-1 bg-offwhite p-1.5 rounded border border-pink-default/10">
                              {item.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-offwhite border-t border-pink-default/20 flex justify-end shrink-0">
              <button
                type="button"
                onClick={handleCloseDetails}
                className="px-5 py-2.5 bg-charcoal hover:bg-charcoal/80 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
