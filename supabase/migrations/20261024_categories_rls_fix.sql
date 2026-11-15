-- ====================================================================
-- MIGRATION: 20261024_categories_rls_fix.sql
-- Módulo: Correção de RLS para Visitantes Públicos e Unicidade de Categorias
-- Oficina do Sim
-- ====================================================================

-- --------------------------------------------------------------------
-- 1. VERIFICAÇÃO PREVENTIVA DE DUPLICATAS EXISTENTES
-- Execute esta consulta primeiro para confirmar que não há duplicatas:
-- SELECT lower(trim(name)), count(*) 
-- FROM public.categories 
-- GROUP BY lower(trim(name)) 
-- HAVING count(*) > 1;
-- --------------------------------------------------------------------

-- 2. GARANTIR ÍNDICE DE UNICIDADE CASE-INSENSITIVE PARA CATEGORIAS
-- Impede duplicidades ignorando espaços e maiúsculas/minúsculas
CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_name_case_insensitive
ON public.categories (lower(trim(name)));

CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_slug_case_insensitive
ON public.categories (lower(trim(slug)));

-- --------------------------------------------------------------------
-- 3. CORREÇÃO DA POLÍTICA DE RLS PARA VISITANTES PÚBLICOS / SAFARI IPHONE
-- Problema identificado:
-- A política anterior combinava a leitura de categorias com uma subquery
-- em 'public.profiles'. Como usuários não autenticados (visitantes) não
-- possuem permissão de leitura na tabela 'profiles', o PostgreSQL abortava
-- com erro 42501 (permission denied for table profiles), ativando o fallback
-- sem categorias destacadas na Home.
--
-- Solução:
-- Separar a leitura pública de categorias ativas em uma política isolada
-- e simples (USING active = true), permitindo que navegadores móveis e
-- visitantes sem login visualizem as coleções com 100% de confiabilidade.
-- --------------------------------------------------------------------

-- Remover políticas antigas de SELECT em categories
DROP POLICY IF EXISTS "Categorias ativas visíveis para todos ou todas para admin" ON public.categories;
DROP POLICY IF EXISTS "Categorias públicas visíveis para todos" ON public.categories;
DROP POLICY IF EXISTS "Categorias ativas visíveis para todos" ON public.categories;

-- Política 1: Qualquer visitante pode visualizar categorias ativas
CREATE POLICY "Categorias ativas visíveis para todos"
ON public.categories
FOR SELECT
USING (active = true);

-- Política 2: Administradores e donos autenticados podem visualizar todas (inclusive inativas)
CREATE POLICY "Administradores podem visualizar todas as categorias"
ON public.categories
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin', 'owner')
    )
);

-- Garantir que RLS continua ativo na tabela
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
