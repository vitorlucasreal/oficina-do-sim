-- ====================================================================
-- MIGRATION: 20261030_quotes_module.sql
-- Módulo: Registro Seguro e Gerenciamento de Orçamentos
-- Oficina do Sim
-- Revisão: Validação Estrita de Preços no Servidor & Idempotência Obrigatória
-- ====================================================================

-- 1. Sequência para numeração sequencial atômica de orçamentos (ex: ORC-1001, ORC-1002...)
CREATE SEQUENCE IF NOT EXISTS public.quote_number_seq START WITH 1001 INCREMENT BY 1;

-- 2. Função interna para gerar o próximo número de orçamento único
CREATE OR REPLACE FUNCTION public.generate_next_quote_number()
RETURNS TEXT AS $$
BEGIN
    RETURN 'ORC-' || nextval('public.quote_number_seq')::text;
END;
$$ LANGUAGE plpgsql;

-- 3. Tabela de Orçamentos (public.quotes)
CREATE TABLE IF NOT EXISTS public.quotes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quote_number TEXT NOT NULL DEFAULT public.generate_next_quote_number() UNIQUE,
    idempotency_key TEXT NOT NULL UNIQUE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    shipping_address JSONB NOT NULL DEFAULT '{}'::jsonb,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    discount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    shipping_cost NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    status TEXT NOT NULL DEFAULT 'Aguardando confirmação' CHECK (
        status IN (
            'Aguardando confirmação',
            'Confirmado',
            'Em produção',
            'Concluído',
            'Não convertido',
            'Cancelado'
        )
    ),
    status_history JSONB NOT NULL DEFAULT '[]'::jsonb,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Garantir restrições na tabela caso ela já tenha sido criada anteriormente
DO $$
BEGIN
    ALTER TABLE public.quotes ALTER COLUMN quote_number SET DEFAULT public.generate_next_quote_number();
    ALTER TABLE public.quotes ALTER COLUMN idempotency_key SET NOT NULL;
EXCEPTION
    WHEN OTHERS THEN NULL;
END $$;

-- 4. Trigger BEFORE INSERT para garantir a geração atômica caso quote_number venha nulo ou vazio
CREATE OR REPLACE FUNCTION public.set_quote_number_default()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.quote_number IS NULL OR trim(NEW.quote_number) = '' THEN
        NEW.quote_number := public.generate_next_quote_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_quotes_set_number ON public.quotes;
CREATE TRIGGER trigger_quotes_set_number
BEFORE INSERT ON public.quotes
FOR EACH ROW
EXECUTE FUNCTION public.set_quote_number_default();

-- 5. Trigger para manter o campo updated_at atualizado automaticamente
CREATE OR REPLACE FUNCTION public.set_quotes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_quotes_updated_at ON public.quotes;
CREATE TRIGGER trigger_quotes_updated_at
BEFORE UPDATE ON public.quotes
FOR EACH ROW
EXECUTE FUNCTION public.set_quotes_updated_at();

-- 6. Índices para buscas rápidas e integridade no painel administrativo
CREATE INDEX IF NOT EXISTS idx_quotes_quote_number ON public.quotes(quote_number);
CREATE INDEX IF NOT EXISTS idx_quotes_idempotency_key ON public.quotes(idempotency_key);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON public.quotes(status);
CREATE INDEX IF NOT EXISTS idx_quotes_created_at ON public.quotes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotes_user_id ON public.quotes(user_id);
CREATE INDEX IF NOT EXISTS idx_quotes_customer_name ON public.quotes USING gin (to_tsvector('portuguese', customer_name));

-- 7. FUNÇÃO RPC CONTROLADA COM SECURITY DEFINER PARA CRIAÇÃO PÚBLICA DE ORÇAMENTOS
-- Requisitos de segurança & integridade financeira:
-- - search_path fixo (public, pg_temp) para evitar sequestro de path.
-- - Chave de idempotência OBRIGATÓRIA (não nula, não vazia, 8 a 128 caracteres).
-- - Validação estrita de preços contra o catálogo oficial (public.products):
--   * Valida se cada produto existe e está ativo (active = true).
--   * Usa o preço oficial vigente (promo_price quando is_promo é true e válido; senão price).
--   * Ignora preços unitários enviados pelo frontend.
--   * Grava snapshot dos itens com preços oficiais para blindar orçamentos futuros.
-- - Desconto e frete estritamente fixados em R$ 0,00 no servidor (V1 sem cálculo de frete/cupom no checkout).
-- - Cálculo do subtotal e total exclusivamente no banco (total = subtotal).
-- - Status inicial estritamente 'Aguardando confirmação'.
-- - Histórico inicial gerado internamente pelo banco.
-- - Geração sequencial atômica via sequência protegida apenas para orçamentos novos.
-- - Idempotência atômica: repetição da mesma chave retorna o registro original sem duplicar.

-- Remover assinatura legada com parâmetros financeiros caso a migration anterior tenha sido executada
DROP FUNCTION IF EXISTS public.create_public_quote(
    TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, NUMERIC, NUMERIC, NUMERIC, NUMERIC, TEXT
);
DROP FUNCTION IF EXISTS public.create_public_quote(
    TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, TEXT
);

CREATE OR REPLACE FUNCTION public.create_public_quote(
    p_idempotency_key TEXT,
    p_customer_name TEXT,
    p_customer_phone TEXT,
    p_customer_email TEXT DEFAULT NULL,
    p_shipping_address JSONB DEFAULT '{}'::jsonb,
    p_items JSONB DEFAULT '[]'::jsonb,
    p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_clean_key TEXT := trim(coalesce(p_idempotency_key, ''));
    v_existing_quote public.quotes%ROWTYPE;
    v_inserted_quote public.quotes%ROWTYPE;
    v_calculated_subtotal NUMERIC(10, 2) := 0.00;
    v_calculated_total NUMERIC(10, 2) := 0.00;
    v_discount CONSTANT NUMERIC(10, 2) := 0.00;
    v_shipping_cost CONSTANT NUMERIC(10, 2) := 0.00;
    v_item JSONB;
    v_product_id_str TEXT;
    v_product_id UUID;
    v_db_product public.products%ROWTYPE;
    v_qty INT;
    v_unit_price NUMERIC(10, 2);
    v_item_total NUMERIC(10, 2);
    v_validated_items JSONB := '[]'::jsonb;
    v_customizations JSONB;
    v_observations TEXT;
    v_quote_num TEXT;
    v_initial_history JSONB;
    v_user_id UUID := auth.uid();
BEGIN
    -- 1. VALIDAÇÃO OBRIGATÓRIA DA CHAVE DE IDEMPOTÊNCIA
    -- Não aceitar NULL, strings vazias ou tamanhos fora do intervalo seguro (8 a 128 chars)
    IF p_idempotency_key IS NULL OR v_clean_key = '' THEN
        RAISE EXCEPTION 'A chave de idempotência (idempotency_key) é obrigatória.';
    END IF;

    IF length(v_clean_key) < 8 OR length(v_clean_key) > 128 THEN
        RAISE EXCEPTION 'A chave de idempotência deve conter entre 8 e 128 caracteres.';
    END IF;

    -- Idempotência preventiva: se a chave já existe, retorna o registro imediatamente sem avançar a sequence
    SELECT * INTO v_existing_quote
    FROM public.quotes
    WHERE idempotency_key = v_clean_key;

    IF FOUND THEN
        RETURN to_jsonb(v_existing_quote);
    END IF;

    -- 2. VALIDAÇÃO OBRIGATÓRIA DOS DADOS DO CLIENTE
    IF trim(coalesce(p_customer_name, '')) = '' THEN
        RAISE EXCEPTION 'O nome do cliente é obrigatório.';
    END IF;

    IF trim(coalesce(p_customer_phone, '')) = '' THEN
        RAISE EXCEPTION 'O telefone/WhatsApp de contato é obrigatório.';
    END IF;

    -- 3. VALIDAÇÃO DO ENDEREÇO DE ENTREGA
    IF p_shipping_address IS NULL OR jsonb_typeof(p_shipping_address) <> 'object' OR
       trim(coalesce(p_shipping_address->>'street', '')) = '' OR
       trim(coalesce(coalesce(p_shipping_address->>'house_number', p_shipping_address->>'houseNumber'), '')) = '' OR
       trim(coalesce(p_shipping_address->>'neighborhood', '')) = '' OR
       trim(coalesce(p_shipping_address->>'city', '')) = '' OR
       trim(coalesce(p_shipping_address->>'state', '')) = '' OR
       trim(coalesce(p_shipping_address->>'cep', '')) = '' THEN
        RAISE EXCEPTION 'Endereço de entrega incompleto. Preencha rua, número, bairro, cidade, estado e CEP.';
    END IF;

    -- 4. VALIDAÇÃO DOS PRODUTOS E PREÇOS NO CATÁLOGO OFICIAL (public.products)
    IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'A sacola de orçamento deve conter pelo menos um produto.';
    END IF;

    -- Iterar sobre cada item enviado, consultar catálogo oficial no banco e calcular valores
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        -- Quantidade
        v_qty := coalesce((v_item->>'quantity')::int, 0);
        IF v_qty <= 0 THEN
            RAISE EXCEPTION 'A quantidade de cada produto deve ser maior que zero.';
        END IF;

        IF v_qty > 10000 THEN
            RAISE EXCEPTION 'A quantidade solicitada para um produto excede o limite máximo permitido (10.000).';
        END IF;

        -- Identificador do produto
        v_product_id_str := trim(coalesce(v_item->>'productId', v_item->>'product_id', v_item->>'id', ''));
        IF v_product_id_str = '' THEN
            RAISE EXCEPTION 'O identificador do produto (productId) é obrigatório.';
        END IF;

        BEGIN
            v_product_id := v_product_id_str::uuid;
        EXCEPTION
            WHEN OTHERS THEN
                RAISE EXCEPTION 'Identificador de produto inválido: %', v_product_id_str;
        END;

        -- Consulta estrita ao catálogo oficial no banco de dados
        SELECT * INTO v_db_product
        FROM public.products
        WHERE id = v_product_id;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Produto não encontrado no catálogo oficial: %', v_product_id_str;
        END IF;

        -- Validação de disponibilidade para venda
        IF v_db_product.active IS NOT TRUE THEN
            RAISE EXCEPTION 'O produto "%" não está disponível para venda no momento.', v_db_product.name;
        END IF;

        -- Determinar preço oficial considerando promoção vigente
        IF v_db_product.is_promo IS TRUE 
           AND v_db_product.promo_price IS NOT NULL 
           AND v_db_product.promo_price > 0 THEN
            v_unit_price := round(v_db_product.promo_price::numeric, 2);
        ELSE
            v_unit_price := round(coalesce(v_db_product.price, 0.00)::numeric, 2);
        END IF;

        IF v_unit_price < 0 THEN
            RAISE EXCEPTION 'Preço do produto "%" inválido no catálogo.', v_db_product.name;
        END IF;

        v_item_total := round((v_unit_price * v_qty)::numeric, 2);
        v_calculated_subtotal := v_calculated_subtotal + v_item_total;

        -- Preservar customizações e observações enviadas pelo cliente
        v_customizations := v_item->'customizations';
        IF v_customizations IS NOT NULL AND jsonb_typeof(v_customizations) <> 'object' THEN
            v_customizations := NULL;
        END IF;

        v_observations := trim(coalesce(v_item->>'observations', v_customizations->>'observations', ''));

        -- Construir snapshot imutável validado pelo servidor com dados oficiais
        v_validated_items := v_validated_items || jsonb_build_array(
            jsonb_build_object(
                'productId', v_db_product.id::text,
                'productName', v_db_product.name,
                'quantity', v_qty,
                'unitPrice', v_unit_price,
                'totalPrice', v_item_total,
                'customizations', v_customizations,
                'observations', NULLIF(v_observations, ''),
                'image', coalesce(v_db_product.image_url, v_item->>'image', '')
            )
        );
    END LOOP;

    -- 5. DESCONTO, FRETE E TOTAL OFICIAL (V1: desconto e frete fixados em R$ 0,00 no servidor)
    -- Não há cálculo oficial de frete nem autorização de desconto no checkout público desta versão.
    -- Total corresponde exclusivamente ao subtotal oficial dos produtos validados no catálogo.
    v_calculated_total := v_calculated_subtotal;
    IF v_calculated_total < 0 THEN
        v_calculated_total := 0.00;
    END IF;

    -- 6. GERAÇÃO CONTROLADA DO NÚMERO DO ORÇAMENTO VIA SEQUÊNCIA PROTEGIDA
    v_quote_num := public.generate_next_quote_number();

    -- 7. HISTÓRICO INICIAL GERADO INTERNAMENTE PELO BANCO (IMPEDE AUDITORIA FALSA)
    v_initial_history := jsonb_build_array(
        jsonb_build_object(
            'status', 'Aguardando confirmação',
            'changedAt', to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
            'changedBy', 'Cliente (Site)',
            'notes', 'Orçamento registrado com preços oficiais do catálogo.'
        )
    );

    -- 8. INSERÇÃO COM CAPTURA DE CONCORRÊNCIA POR IDEMPOTENCY_KEY
    BEGIN
        INSERT INTO public.quotes (
            quote_number,
            idempotency_key,
            user_id,
            customer_name,
            customer_phone,
            customer_email,
            shipping_address,
            items,
            subtotal,
            discount,
            shipping_cost,
            total,
            status,
            status_history,
            notes,
            created_at,
            updated_at
        ) VALUES (
            v_quote_num,
            v_clean_key,
            v_user_id,
            trim(p_customer_name),
            trim(p_customer_phone),
            NULLIF(trim(coalesce(p_customer_email, '')), ''),
            p_shipping_address,
            v_validated_items,
            v_calculated_subtotal,
            v_discount,
            v_shipping_cost,
            v_calculated_total,
            'Aguardando confirmação',
            v_initial_history,
            NULLIF(trim(coalesce(p_notes, '')), ''),
            now(),
            now()
        )
        RETURNING * INTO v_inserted_quote;

        RETURN to_jsonb(v_inserted_quote);
    EXCEPTION
        WHEN unique_violation THEN
            -- Se outra transação concorrente inseriu a mesma chave no mesmo instante
            SELECT * INTO v_existing_quote
            FROM public.quotes
            WHERE idempotency_key = v_clean_key;

            IF FOUND THEN
                RETURN to_jsonb(v_existing_quote);
            END IF;
            RAISE;
    END;
END;
$$;

-- 8. PROTEÇÃO DE PRIVILÉGIOS (GRANTS E REVOKES)
-- Protege a sequência: visitantes NÃO podem consumir números diretamente
REVOKE ALL ON SEQUENCE public.quote_number_seq FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.generate_next_quote_number() FROM PUBLIC, anon, authenticated;

-- Protege a tabela quotes: visitantes NÃO podem inserir ou consultar diretamente
REVOKE ALL ON TABLE public.quotes FROM PUBLIC, anon;
REVOKE INSERT ON TABLE public.quotes FROM anon, authenticated;

-- Administradores autenticados e service_role mantêm acesso aos dados
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, UPDATE, DELETE ON TABLE public.quotes TO authenticated;
GRANT ALL ON TABLE public.quotes TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.quote_number_seq TO service_role;

-- Libera execução da RPC controlada para clientes públicos e autenticados
GRANT EXECUTE ON FUNCTION public.create_public_quote(
    TEXT, TEXT, TEXT, TEXT, JSONB, JSONB, TEXT
) TO anon, authenticated, service_role;

-- 9. CONFIGURAÇÃO DE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;

-- Limpar políticas antigas
DROP POLICY IF EXISTS "Permitir inserção pública de orçamentos" ON public.quotes;
DROP POLICY IF EXISTS "Apenas administradores podem inserir orçamentos diretamente" ON public.quotes;
DROP POLICY IF EXISTS "Apenas administradores podem visualizar orçamentos" ON public.quotes;
DROP POLICY IF EXISTS "Apenas administradores podem atualizar orçamentos" ON public.quotes;
DROP POLICY IF EXISTS "Apenas administradores podem excluir orçamentos" ON public.quotes;

-- POLÍTICA 1: Inserção Direta na Tabela Restrita a Administradores
CREATE POLICY "Apenas administradores podem inserir orçamentos diretamente"
ON public.quotes
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role IN ('admin', 'owner')
    )
);

-- POLÍTICA 2: Leitura Restrita a Administradores
CREATE POLICY "Apenas administradores podem visualizar orçamentos"
ON public.quotes
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role IN ('admin', 'owner')
    )
);

-- POLÍTICA 3: Atualização Restrita a Administradores
CREATE POLICY "Apenas administradores podem atualizar orçamentos"
ON public.quotes
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role IN ('admin', 'owner')
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role IN ('admin', 'owner')
    )
);

-- POLÍTICA 4: Exclusão Restrita a Administradores
CREATE POLICY "Apenas administradores podem excluir orçamentos"
ON public.quotes
FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
          AND profiles.role IN ('admin', 'owner')
    )
);

-- ====================================================================
-- Fim da migration 20261030_quotes_module.sql
-- ====================================================================
