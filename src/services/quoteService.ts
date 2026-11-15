import { supabase } from "../lib/supabase";
import {
  Quote,
  QuoteStatus,
  QuoteItemSnapshot,
  QuoteShippingAddress,
  QuoteStatusHistoryEntry,
  CartItem,
  Profile,
} from "../types";

/**
 * Normaliza os dados salvos no banco (snake_case) para a interface Quote (camelCase)
 */
export function mapDbRowToQuote(row: any): Quote {
  return {
    id: row.id,
    quoteNumber: row.quote_number,
    idempotencyKey: row.idempotency_key,
    userId: row.user_id,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    shippingAddress: {
      street: row.shipping_address?.street || "",
      houseNumber: row.shipping_address?.house_number || row.shipping_address?.houseNumber || "",
      complement: row.shipping_address?.complement || null,
      neighborhood: row.shipping_address?.neighborhood || "",
      city: row.shipping_address?.city || "",
      state: row.shipping_address?.state || "",
      cep: row.shipping_address?.cep || "",
      reference: row.shipping_address?.reference || null,
    },
    items: Array.isArray(row.items)
      ? row.items.map((item: any) => ({
          productId: item.productId || item.product_id || item.id || "",
          productName: item.productName || item.product_name || item.name || "Produto Personalizado",
          quantity: item.quantity || 1,
          unitPrice: Number(item.unitPrice ?? item.unit_price ?? item.price ?? 0),
          totalPrice: Number(item.totalPrice ?? item.total_price ?? ((item.unitPrice ?? 0) * (item.quantity ?? 1))),
          customizations: item.customizations || null,
          observations: item.observations || null,
          image: item.image || item.product_data?.image || "",
        }))
      : [],
    subtotal: Number(row.subtotal || 0),
    discount: Number(row.discount || 0),
    shippingCost: Number(row.shipping_cost || 0),
    total: Number(row.total || 0),
    status: (row.status as QuoteStatus) || "Aguardando confirmação",
    statusHistory: Array.isArray(row.status_history)
      ? row.status_history.map((h: any) => ({
          status: h.status,
          changedAt: h.changedAt || h.changed_at || new Date().toISOString(),
          changedBy: h.changedBy || h.changed_by || "Sistema",
          notes: h.notes || null,
        }))
      : [],
    notes: row.notes || null,
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export interface CreateQuoteParams {
  cart: CartItem[];
  profile: Partial<Profile> | null;
  userEmail?: string | null;
  userId?: string | null;
  idempotencyKey: string;
  notes?: string;
}

export interface CreateQuoteResult {
  success: boolean;
  quote?: Quote;
  error?: string;
  isDuplicate?: boolean;
}

/**
 * Registra o orçamento no Supabase de forma atômica e segura.
 * 
 * Regras de Integridade:
 * 1. O número do orçamento (ex: ORC-1001) é gerado exclusivamente no Supabase via sequence PostgreSQL atômica.
 * 2. Em caso de falha de conexão ou erro no banco, retorna success: false (o WhatsApp NÃO abre).
 * 3. A chave de idempotência é respeitada: se já existir no banco, retorna o registro original sem duplicar.
 * 4. Nenhum registro em localStorage é considerado oficial.
 */
export async function registerQuote(params: CreateQuoteParams): Promise<CreateQuoteResult> {
  const { cart, profile, userEmail, userId, idempotencyKey, notes } = params;

  // 1. Validação do carrinho
  if (!cart || cart.length === 0) {
    return {
      success: false,
      error: "Sua sacola está vazia. Adicione produtos antes de gerar um orçamento.",
    };
  }

  // 2. Validação dos dados do cliente e entrega
  const customerName = profile?.name?.trim() || "";
  const customerPhone = profile?.phone?.trim() || "";
  const customerEmail = profile?.email?.trim() || userEmail?.trim() || null;

  if (!customerName) {
    return {
      success: false,
      error: "Por favor, informe seu nome para o orçamento.",
    };
  }

  if (!customerPhone) {
    return {
      success: false,
      error: "Por favor, informe seu telefone/WhatsApp para contato.",
    };
  }

  const shippingAddress: QuoteShippingAddress = {
    street: profile?.street?.trim() || "",
    houseNumber: profile?.house_number?.trim() || "",
    complement: profile?.complement?.trim() || null,
    neighborhood: profile?.neighborhood?.trim() || "",
    city: profile?.city?.trim() || "",
    state: profile?.state?.trim() || "",
    cep: profile?.cep?.trim() || "",
    reference: profile?.reference?.trim() || null,
  };

  if (
    !shippingAddress.street ||
    !shippingAddress.houseNumber ||
    !shippingAddress.neighborhood ||
    !shippingAddress.city ||
    !shippingAddress.state ||
    !shippingAddress.cep
  ) {
    return {
      success: false,
      error: "Por favor, preencha o endereço completo de entrega para calcularmos seu orçamento.",
    };
  }

  // 3. Validação obrigatória da chave de idempotência no frontend
  const cleanKey = idempotencyKey?.trim() || "";
  if (!cleanKey || cleanKey.length < 8 || cleanKey.length > 128) {
    return {
      success: false,
      error: "Identificador da transação inválido ou ausente. Por favor, tente novamente.",
    };
  }

  // 4. Preparação do payload dos produtos
  // Observação de Integridade Financeira:
  // Os preços e subtotais oficiais são validados e calculados exclusivamente no banco de dados (public.products).
  // Os valores enviados abaixo são apenas referenciais para a RPC; prevalece estritamente o catálogo oficial.
  const itemPayload = cart.map((item) => ({
    productId: item.product.id,
    productName: item.product.name,
    quantity: Math.max(1, Math.floor(item.quantity)),
    customizations: item.customizations || null,
    observations: item.customizations?.observations || null,
    image: item.product.image || "",
  }));

  // 5. Salvar exclusivamente via RPC controlada no Supabase (com SECURITY DEFINER e idempotência interna)
  try {
    const { data, error } = await supabase.rpc("create_public_quote", {
      p_idempotency_key: cleanKey,
      p_customer_name: customerName,
      p_customer_phone: customerPhone,
      p_customer_email: customerEmail,
      p_shipping_address: shippingAddress,
      p_items: itemPayload,
      p_notes: notes || null,
    });

    if (error) {
      console.error("Falha ao registrar orçamento via RPC no Supabase:", error);
      return {
        success: false,
        error: `Não foi possível registrar o orçamento no servidor (${error.message || "Falha na conexão"}). Por favor, tente novamente.`,
      };
    }

    if (!data || !data.quote_number) {
      return {
        success: false,
        error: "O servidor não retornou a confirmação completa do orçamento. Tente novamente.",
      };
    }

    const savedQuote = mapDbRowToQuote(data);

    return {
      success: true,
      quote: savedQuote,
    };
  } catch (err: any) {
    console.error("Exceção ao registrar orçamento:", err);
    return {
      success: false,
      error: err?.message || "Instabilidade na comunicação com o banco de dados. Tente novamente.",
    };
  }
}

/**
 * Consulta a lista oficial de orçamentos para o painel administrativo.
 * Retorna exclusivamente os registros salvos no Supabase.
 */
export async function getAdminQuotes(): Promise<{ quotes: Quote[]; error: string | null }> {
  try {
    const { data, error } = await supabase
      .from("quotes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erro ao consultar orçamentos no Supabase:", error);
      return {
        quotes: [],
        error: `Falha ao carregar orçamentos do banco de dados: ${error.message}`,
      };
    }

    const remoteQuotes = (data || []).map(mapDbRowToQuote);
    return { quotes: remoteQuotes, error: null };
  } catch (err: any) {
    console.error("Exceção ao carregar orçamentos:", err);
    return {
      quotes: [],
      error: err.message || "Erro de conexão ao carregar orçamentos do servidor.",
    };
  }
}

/**
 * Atualiza o status de um orçamento no painel administrativo.
 * Só retorna sucesso após confirmação inequívoca de persistência no Supabase.
 */
export async function updateQuoteStatus(
  quoteId: string,
  newStatus: QuoteStatus,
  notes: string = "",
  changedBy: string = "Administrador"
): Promise<{ success: boolean; quote?: Quote; error?: string }> {
  const nowIso = new Date().toISOString();
  const newEntry: QuoteStatusHistoryEntry = {
    status: newStatus,
    changedAt: nowIso,
    changedBy,
    notes: notes || null,
  };

  try {
    // 1. Buscar o histórico atual no Supabase para garantir integridade atômica
    const { data: currentQuote, error: fetchError } = await supabase
      .from("quotes")
      .select("status_history")
      .eq("id", quoteId)
      .single();

    if (fetchError || !currentQuote) {
      console.error("Erro ao localizar orçamento no Supabase para atualização:", fetchError);
      return {
        success: false,
        error: `Não foi possível localizar o orçamento no banco de dados (${fetchError?.message || "Registro não encontrado"}).`,
      };
    }

    const existingHistory = Array.isArray(currentQuote.status_history)
      ? currentQuote.status_history
      : [];
    const updatedHistory = [...existingHistory, newEntry];

    // 2. Executar a atualização no Supabase e verificar retorno
    const { data: updatedData, error: updateError } = await supabase
      .from("quotes")
      .update({
        status: newStatus,
        status_history: updatedHistory,
        updated_at: nowIso,
        ...(notes ? { notes } : {}),
      })
      .eq("id", quoteId)
      .select()
      .single();

    if (updateError || !updatedData) {
      console.error("Erro ao atualizar status no Supabase:", updateError);
      return {
        success: false,
        error: `Falha ao salvar a alteração de status no banco de dados: ${updateError?.message || "Erro desconhecido"}`,
      };
    }

    // 3. Sucesso confirmado pelo Supabase
    return {
      success: true,
      quote: mapDbRowToQuote(updatedData),
    };
  } catch (err: any) {
    console.error("Exceção ao atualizar status no Supabase:", err);
    return {
      success: false,
      error: err.message || "Erro inesperado ao conectar ao banco de dados para alterar o status.",
    };
  }
}
