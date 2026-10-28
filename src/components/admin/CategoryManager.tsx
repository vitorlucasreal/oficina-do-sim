import React, { useState, useMemo } from "react";
import {
  Tag,
  Plus,
  Edit2,
  Check,
  X,
  Eye,
  EyeOff,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Search,
  Package,
  Loader2,
  Star,
  Home,
  GripVertical,
  ChevronUp,
  ChevronDown,
  Sparkles,
  Layers,
} from "lucide-react";
import { Category } from "../../types";
import { useCategories } from "../../hooks/useCategories";
import {
  generateSlug,
  isExactDuplicate,
  findSimilarCategory,
} from "../../utils/categoryUtils";
import {
  CategoryArtworkThumbnail,
  CategoryArtworkIcon,
  getCategoryFrameType,
} from "../CategoryIllustration";

export default function CategoryManager() {
  const {
    categories,
    loading,
    error,
    createCategory,
    updateCategory,
    reorderFeaturedCategories,
    toggleActive,
    deleteCategory,
    refetch,
  } = useCategories();

  // Busca e Filtros
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive" | "featured">("all");

  // Feedback geral no topo
  const [actionAlert, setActionAlert] = useState<{
    type: "error" | "warning" | "success";
    message: string;
  } | null>(null);

  // Drag and Drop State
  const [draggedCatId, setDraggedCatId] = useState<string | null>(null);
  const [dragOverCatId, setDragOverCatId] = useState<string | null>(null);

  // Novo cadastro
  const [isCreating, setIsCreating] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDesc, setNewCategoryDesc] = useState("");
  const [newCategoryFeatured, setNewCategoryFeatured] = useState(false);
  const [newCategoryOrder, setNewCategoryOrder] = useState<number>(1);
  const [createFeedback, setCreateFeedback] = useState<{
    type: "error" | "warning" | "success";
    message: string;
    similarCategory?: Category;
  } | null>(null);

  // Modal / Edição completa de categoria
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editIsFeatured, setEditIsFeatured] = useState(false);
  const [editHomeOrder, setEditHomeOrder] = useState<number>(1);
  const [editActive, setEditActive] = useState(true);
  const [editModalError, setEditModalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Confirmação de exclusão
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Categorias destacadas para a Home atualmente (ordenadas por home_order, máximo 6)
  const homeFeaturedCategories = useMemo(() => {
    return categories
      .filter((c) => c.is_featured_home)
      .sort((a, b) => (a.home_order ?? 0) - (b.home_order ?? 0));
  }, [categories]);

  // Quantidade de destaques totais e ativos visíveis na Home
  const totalFeaturedCount = homeFeaturedCategories.length;
  const activeFeaturedCount = useMemo(() => {
    return homeFeaturedCategories.filter((c) => c.active !== false).length;
  }, [homeFeaturedCategories]);

  // Categorias filtradas para a tabela
  const filteredCategories = useMemo(() => {
    return categories.filter((cat) => {
      const matchesSearch =
        cat.name.toLowerCase().includes(search.toLowerCase()) ||
        cat.slug.toLowerCase().includes(search.toLowerCase()) ||
        (cat.description && cat.description.toLowerCase().includes(search.toLowerCase()));

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && cat.active) ||
        (statusFilter === "inactive" && !cat.active) ||
        (statusFilter === "featured" && cat.is_featured_home);

      return matchesSearch && matchesStatus;
    });
  }, [categories, search, statusFilter]);

  // Handler de validação em tempo real ao digitar nova categoria
  const handleNewNameChange = (val: string) => {
    setNewCategoryName(val);
    setCreateFeedback(null);

    const trimmed = val.trim();
    if (!trimmed) return;

    if (isExactDuplicate(trimmed, categories)) {
      setCreateFeedback({
        type: "error",
        message: "Já existe uma categoria com esse nome.",
      });
      return;
    }

    const similar = findSimilarCategory(trimmed, categories);
    if (similar) {
      setCreateFeedback({
        type: "warning",
        message: `Já existe uma categoria semelhante: "${similar.name}".`,
        similarCategory: similar,
      });
    }
  };

  // Criar categoria (sem necessidade de imagem)
  const handleCreate = async (force: boolean = false) => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setCreateFeedback({
        type: "error",
        message: "Por favor, digite o nome da categoria.",
      });
      return;
    }

    if (isExactDuplicate(trimmed, categories)) {
      setCreateFeedback({
        type: "error",
        message: "Já existe uma categoria com esse nome.",
      });
      return;
    }

    if (newCategoryFeatured && totalFeaturedCount >= 6) {
      setCreateFeedback({
        type: "error",
        message: "Limite atingido: a página inicial já possui 6 categorias destacadas. Desative uma categoria antes de destacar outra.",
      });
      return;
    }

    const similar = findSimilarCategory(trimmed, categories);
    if (similar && !force && createFeedback?.type !== "warning") {
      setCreateFeedback({
        type: "warning",
        message: `Já existe uma categoria semelhante: "${similar.name}". Deseja continuar e criar mesmo assim?`,
        similarCategory: similar,
      });
      return;
    }

    setIsSubmitting(true);
    const result = await createCategory({
      name: trimmed,
      description: newCategoryDesc,
      image_url: "",
      is_featured_home: newCategoryFeatured,
      home_order: newCategoryOrder,
    });
    setIsSubmitting(false);

    if (result.success) {
      setNewCategoryName("");
      setNewCategoryDesc("");
      setNewCategoryFeatured(false);
      setNewCategoryOrder(1);
      setCreateFeedback({
        type: "success",
        message: `Categoria "${result.category?.name}" cadastrada com sucesso!`,
      });
      setTimeout(() => {
        setIsCreating(false);
        setCreateFeedback(null);
      }, 1500);
    } else {
      setCreateFeedback({
        type: "error",
        message: result.error || "Erro ao criar categoria.",
      });
    }
  };

  // Abrir Modal de Edição Completa
  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setEditName(cat.name);
    setEditDescription(cat.description || "");
    setEditIsFeatured(Boolean(cat.is_featured_home));
    setEditHomeOrder(cat.home_order || 1);
    setEditActive(cat.active);
    setEditModalError(null);
  };

  const closeEditModal = () => {
    setEditingCategory(null);
    setEditModalError(null);
  };

  // Salvar Edição Completa (sem upload de imagem, preserva image_url existente no banco)
  const handleSaveModalEdit = async () => {
    if (!editingCategory) return;

    const trimmed = editName.trim();
    if (!trimmed) {
      setEditModalError("O nome da categoria não pode ficar vazio.");
      return;
    }

    if (isExactDuplicate(trimmed, categories, editingCategory.id)) {
      setEditModalError("Já existe uma categoria com esse nome.");
      return;
    }

    if (editIsFeatured) {
      const otherFeatured = categories.filter(
        (c) => c.id !== editingCategory.id && c.is_featured_home
      );
      if (otherFeatured.length >= 6) {
        setEditModalError("Limite atingido: você pode exibir no máximo 6 categorias na página inicial. Desative outra primeiro.");
        return;
      }
    }

    setIsSubmitting(true);
    setEditModalError(null);

    const res = await updateCategory(editingCategory.id, {
      name: trimmed,
      description: editDescription,
      image_url: editingCategory.image_url || editingCategory.image || "",
      is_featured_home: editIsFeatured,
      home_order: Number(editHomeOrder) || 1,
      active: editActive,
    });

    setIsSubmitting(false);

    if (res.success) {
      setActionAlert({
        type: "success",
        message: `Categoria "${trimmed}" atualizada com sucesso!`,
      });
      setTimeout(() => setActionAlert(null), 4000);
      closeEditModal();
    } else {
      setEditModalError(res.error || "Erro ao atualizar categoria.");
    }
  };

  // Alternar destaque da Home diretamente na tabela
  const handleToggleHomeFeatured = async (cat: Category) => {
    setActionAlert(null);
    const willBeFeatured = !cat.is_featured_home;

    if (willBeFeatured) {
      if (totalFeaturedCount >= 6) {
        setActionAlert({
          type: "warning",
          message: "Limite atingido: a página inicial já possui 6 categorias destacadas. Desative uma categoria antes de adicionar outra.",
        });
        return;
      }

      // Procura a primeira posição livre entre 1 e 6
      const occupied = new Set(
        categories
          .filter((c) => c.id !== cat.id && c.is_featured_home && c.home_order)
          .map((c) => c.home_order)
      );
      let nextSlot = 1;
      for (let s = 1; s <= 6; s++) {
        if (!occupied.has(s)) {
          nextSlot = s;
          break;
        }
      }

      setIsSubmitting(true);
      const res = await updateCategory(cat.id, {
        is_featured_home: true,
        home_order: nextSlot,
        active: true, // Garante que ao ser destacada na Home, a categoria fica ativa para exibição imediata
      });
      setIsSubmitting(false);

      if (res.success) {
        setActionAlert({
          type: "success",
          message: `Categoria "${cat.name}" destacada com sucesso na Home (Posição #${nextSlot})!`,
        });
        setTimeout(() => setActionAlert(null), 3500);
      } else {
        setActionAlert({
          type: "error",
          message: res.error || "Erro ao ativar destaque da categoria.",
        });
      }
    } else {
      // Desativar categoria destacada
      setIsSubmitting(true);
      const res = await updateCategory(cat.id, {
        is_featured_home: false,
        home_order: 0,
      });
      setIsSubmitting(false);

      if (res.success) {
        // Recompacta as posições restantes para manter posições 1..N consecutivas
        const remainingFeaturedIds = homeFeaturedCategories
          .filter((c) => c.id !== cat.id)
          .map((c) => c.id);

        if (remainingFeaturedIds.length > 0) {
          await reorderFeaturedCategories(remainingFeaturedIds);
        }

        setActionAlert({
          type: "success",
          message: `Categoria "${cat.name}" removida dos destaques da Home.`,
        });
        setTimeout(() => setActionAlert(null), 3500);
      } else {
        setActionAlert({
          type: "error",
          message: res.error || "Erro ao remover destaque da categoria.",
        });
      }
    }
  };

  // Alterar a posição de uma categoria destacada (funciona por select ou botões mobile/desktop)
  const handleMoveFeatured = async (cat: Category, targetPosition: number) => {
    if (targetPosition < 1 || targetPosition > homeFeaturedCategories.length) return;
    const currentOrder = homeFeaturedCategories.map((c) => c.id);
    const oldIndex = currentOrder.indexOf(cat.id);
    if (oldIndex === -1 || oldIndex === targetPosition - 1) return;

    const newOrder = [...currentOrder];
    newOrder.splice(oldIndex, 1);
    newOrder.splice(targetPosition - 1, 0, cat.id);

    setIsSubmitting(true);
    const res = await reorderFeaturedCategories(newOrder);
    setIsSubmitting(false);

    if (res.success) {
      setActionAlert({
        type: "success",
        message: `Posição de "${cat.name}" alterada para #${targetPosition} na Home.`,
      });
      setTimeout(() => setActionAlert(null), 3000);
    } else {
      setActionAlert({
        type: "error",
        message: res.error || "Erro ao reordenar destaques.",
      });
    }
  };

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, catId: string) => {
    e.dataTransfer.setData("text/plain", catId);
    e.dataTransfer.effectAllowed = "move";
    setDraggedCatId(catId);
  };

  const handleDragOver = (e: React.DragEvent, targetCatId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverCatId !== targetCatId) {
      setDragOverCatId(targetCatId);
    }
  };

  const handleDragLeave = () => {
    setDragOverCatId(null);
  };

  const handleDrop = async (e: React.DragEvent, targetCatId: string) => {
    e.preventDefault();
    const sourceCatId = e.dataTransfer.getData("text/plain") || draggedCatId;
    setDraggedCatId(null);
    setDragOverCatId(null);

    if (!sourceCatId || sourceCatId === targetCatId) return;

    const sourceCat = categories.find((c) => c.id === sourceCatId);
    const targetCat = categories.find((c) => c.id === targetCatId);
    if (!sourceCat || !targetCat) return;

    const currentOrder = homeFeaturedCategories.map((c) => c.id);
    const sourceIdx = currentOrder.indexOf(sourceCatId);
    const targetIdx = currentOrder.indexOf(targetCatId);

    if (sourceIdx === -1 || targetIdx === -1) return;

    const newOrder = [...currentOrder];
    newOrder.splice(sourceIdx, 1);
    newOrder.splice(targetIdx, 0, sourceCatId);

    setIsSubmitting(true);
    const res = await reorderFeaturedCategories(newOrder);
    setIsSubmitting(false);

    if (res.success) {
      setActionAlert({
        type: "success",
        message: `Ordem atualizada: "${sourceCat.name}" movida para o destaque #${targetIdx + 1}!`,
      });
      setTimeout(() => setActionAlert(null), 3000);
    } else {
      setActionAlert({
        type: "error",
        message: res.error || "Erro ao salvar a nova ordem dos destaques.",
      });
    }
  };

  // Alternar Status Ativo / Inativo
  const handleToggleActive = async (cat: Category) => {
    setIsSubmitting(true);
    const res = await toggleActive(cat.id, !cat.active);
    setIsSubmitting(false);

    if (res.success) {
      setActionAlert({
        type: "success",
        message: `Categoria "${cat.name}" ${!cat.active ? "ativada" : "desativada"} com sucesso.`,
      });
      setTimeout(() => setActionAlert(null), 3000);
    } else {
      setActionAlert({
        type: "error",
        message: res.error || "Não foi possível alterar o status da categoria.",
      });
    }
  };

  // Excluir Categoria
  const handleDelete = async (id: string) => {
    setDeleteError(null);
    setIsSubmitting(true);
    const res = await deleteCategory(id);
    setIsSubmitting(false);

    if (res.success) {
      setDeleteConfirmId(null);
      setActionAlert({
        type: "success",
        message: "Categoria excluída com sucesso.",
      });
      setTimeout(() => setActionAlert(null), 3000);
    } else {
      setDeleteError(res.error || "Não foi possível excluir a categoria.");
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Alerta de sincronização com o banco de dados */}
      {error && (
        <div className="p-4 rounded-2xl text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-300 flex items-center justify-between shadow-xs animate-in fade-in duration-200">
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Aviso de sincronização com o Supabase:</p>
              <p className="mt-0.5 text-charcoal/80 font-normal">{error}</p>
            </div>
          </div>
          <button
            onClick={() => refetch()}
            className="px-3.5 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-bold text-charcoal hover:bg-amber-100 transition-colors cursor-pointer shrink-0 ml-4"
          >
            Tentar Novamente
          </button>
        </div>
      )}

      {/* Alerta de feedback do sistema */}
      {actionAlert && (
        <div
          className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-xs animate-in fade-in duration-200 ${
            actionAlert.type === "error"
              ? "bg-red-50 text-red-700 border border-red-200"
              : actionAlert.type === "warning"
              ? "bg-amber-50 text-amber-900 border border-amber-200"
              : "bg-green-50 text-green-800 border border-green-200"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {actionAlert.type === "error" && <AlertTriangle size={16} className="text-red-600 shrink-0" />}
            {actionAlert.type === "warning" && <AlertTriangle size={16} className="text-amber-600 shrink-0" />}
            {actionAlert.type === "success" && <CheckCircle2 size={16} className="text-green-600 shrink-0" />}
            <span>{actionAlert.message}</span>
          </div>
          <button onClick={() => setActionAlert(null)} className="p-1 hover:opacity-75 cursor-pointer">
            <X size={15} />
          </button>
        </div>
      )}

      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="font-serif text-2xl font-bold text-charcoal">
            Gerenciamento de Categorias
          </h3>
          <p className="text-xs text-charcoal/70 mt-1">
            Controle as categorias, artes vetoriais e a ordem de exibição na página inicial da loja.
          </p>
        </div>

        <button
          onClick={() => {
            setIsCreating(!isCreating);
            setCreateFeedback(null);
            setNewCategoryName("");
            setNewCategoryDesc("");
            setNewCategoryFeatured(false);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-gold-default hover:bg-gold-dark text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-sm focus:outline-none cursor-pointer shrink-0"
        >
          <Plus size={16} />
          <span>{isCreating ? "Fechar Cadastro" : "Nova Categoria"}</span>
        </button>
      </div>

      {/* Widget Visual: Categorias em Destaque na Home (Slots 1 a 6) com Arraste e Solte */}
      <div className="bg-gradient-to-r from-pink-light/30 via-white to-gold-light/20 border border-pink-default/20 rounded-3xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gold-default/15 text-gold-dark flex items-center justify-center shrink-0">
              <Home size={16} />
            </div>
            <div>
              <h4 className="font-serif font-bold text-charcoal text-sm flex items-center gap-2">
                <span>Destaques da Página Inicial</span>
                <span className="text-[10px] text-gold-dark font-sans font-semibold bg-gold-light/50 px-2 py-0.5 rounded-full">
                  Arraste para reordenar
                </span>
              </h4>
              <p className="text-[11px] text-charcoal/60">
                A Home exibe exatamente 6 cards ilustrados organizados pela ordem definida abaixo.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                activeFeaturedCount === 6
                  ? "bg-green-100 text-green-800 border border-green-200"
                  : activeFeaturedCount > 0
                  ? "bg-amber-100 text-amber-900 border border-amber-200"
                  : "bg-gray-100 text-charcoal/60"
              }`}
            >
              {activeFeaturedCount} de 6 ativas na Home
              {totalFeaturedCount > activeFeaturedCount && (
                <span className="ml-1 text-[11px] font-normal text-amber-800">
                  ({totalFeaturedCount - activeFeaturedCount} inativa{totalFeaturedCount - activeFeaturedCount > 1 ? "s" : ""})
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Grade compacta com os 6 slots com suporte a Arraste e Solte */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[1, 2, 3, 4, 5, 6].map((position) => {
            const featuredInSlot = homeFeaturedCategories.find((c) => c.home_order === position);
            const fallbackFeatured = !featuredInSlot ? homeFeaturedCategories[position - 1] : featuredInSlot;
            const category = fallbackFeatured;
            const isBeingDragged = category && draggedCatId === category.id;
            const isDragOver = category && dragOverCatId === category.id;

            return (
              <div
                key={position}
                draggable={Boolean(category)}
                onDragStart={(e) => category && handleDragStart(e, category.id)}
                onDragOver={(e) => category && handleDragOver(e, category.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => category && handleDrop(e, category.id)}
                className={`relative rounded-2xl border p-2.5 transition-all text-left group select-none ${
                  isBeingDragged
                    ? "opacity-40 border-dashed border-gold-default bg-gold-light/20 scale-95"
                    : isDragOver
                    ? "border-gold-default ring-2 ring-gold-default/30 bg-gold-light/30 scale-102"
                    : category
                    ? "bg-white border-gold-default/30 hover:border-gold-default shadow-2xs cursor-grab active:cursor-grabbing hover:shadow-xs"
                    : "bg-offwhite/50 border-dashed border-charcoal/20 flex flex-col items-center justify-center min-h-[110px]"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gold-dark bg-gold-light/40 px-2 py-0.5 rounded-md flex items-center gap-1">
                    {category && <GripVertical size={11} className="text-gold-dark/60" />}
                    <span>#{position}</span>
                  </span>
                  {category && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(category);
                      }}
                      className="text-charcoal/30 hover:text-gold-default p-1 transition-colors cursor-pointer"
                      title="Editar detalhes da categoria"
                    >
                      <Edit2 size={12} />
                    </button>
                  )}
                </div>

                {category ? (
                  <div className="space-y-2">
                    {/* Visualização da Arte Vetorial correspondente */}
                    <div className="w-full h-14 rounded-xl bg-gradient-to-br from-offwhite via-white to-pink-light/30 border border-pink-default/15 flex items-center justify-center text-gold-dark shadow-2xs group-hover:scale-102 transition-transform">
                      <CategoryArtworkIcon
                        frameType={getCategoryFrameType(category)}
                        className="w-6 h-6 stroke-current"
                      />
                    </div>
                    <div>
                      <p className="font-serif font-bold text-xs text-charcoal truncate" title={category.name}>
                        {category.name}
                      </p>
                      <div className="flex items-center justify-between gap-1 mt-0.5">
                        <span className="text-[9.5px] text-charcoal/50 block capitalize truncate">
                          {getCategoryFrameType(category).replace(/-/g, " ")}
                        </span>
                        {category.active === false && (
                          <span className="text-[8px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-1 rounded shrink-0" title="Categoria inativa não aparece na Home pública">
                            Inativa
                          </span>
                        )}
                      </div>
                      {category.active === false && (
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            await handleToggleActive(category);
                          }}
                          className="text-[9px] text-gold-dark hover:text-gold-default font-semibold underline mt-1 block cursor-pointer"
                        >
                          Ativar para exibir
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <span className="text-[11px] text-charcoal/40 font-medium block">Slot Livre</span>
                    <span className="text-[9px] text-charcoal/30 block mt-0.5">Ative na tabela abaixo</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Painel de Criação de Categoria (Sem campo de upload de imagem) */}
      {isCreating && (
        <div className="bg-white border border-pink-default/30 rounded-3xl p-6 shadow-xs animate-in fade-in duration-200">
          <div className="flex items-center justify-between mb-5 border-b border-pink-default/15 pb-3">
            <div className="flex items-center gap-2">
              <Tag size={18} className="text-gold-dark" />
              <h4 className="font-serif font-bold text-charcoal text-lg">
                Cadastrar Nova Categoria
              </h4>
            </div>
            <button
              onClick={() => setIsCreating(false)}
              className="text-charcoal/40 hover:text-charcoal p-1 rounded-lg cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Lado Esquerdo: Dados da Categoria */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
                  Nome da Categoria *
                </label>
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => handleNewNameChange(e.target.value)}
                  placeholder="Ex: Lembrancinhas, Velas artesanais, Terços..."
                  className="w-full px-4 py-2.5 bg-offwhite border border-pink-default/20 rounded-xl focus:outline-none focus:border-gold-default text-sm text-charcoal"
                  autoFocus
                />
                {newCategoryName.trim() && (
                  <span className="text-[11px] text-charcoal/50 block mt-1">
                    Slug automático:{" "}
                    <code className="bg-pink-light/40 px-1.5 py-0.5 rounded text-charcoal/80 font-mono text-[10px]">
                      {generateSlug(newCategoryName)}
                    </code>
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
                  Descrição Curta (Opcional)
                </label>
                <textarea
                  rows={3}
                  value={newCategoryDesc}
                  onChange={(e) => setNewCategoryDesc(e.target.value)}
                  placeholder="Ex: Mimos e lembranças especiais pensados sob medida para o seu evento..."
                  className="w-full px-4 py-2.5 bg-offwhite border border-pink-default/20 rounded-xl focus:outline-none focus:border-gold-default text-xs text-charcoal resize-none"
                />
              </div>

              {/* Opção de Destaque na Home */}
              <div className="p-4 bg-offwhite rounded-2xl border border-pink-default/20 space-y-3">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={newCategoryFeatured}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      if (checked && totalFeaturedCount >= 6) {
                        setCreateFeedback({
                          type: "warning",
                          message: "Limite atingido: a página inicial já possui 6 categorias destacadas. Desative uma categoria antes de destacar outra.",
                        });
                        return;
                      }
                      setNewCategoryFeatured(checked);
                      setCreateFeedback(null);
                    }}
                    className="w-4 h-4 text-gold-default rounded border-gray-300 focus:ring-gold-default cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-charcoal flex items-center gap-1.5">
                      <Star size={13} className="text-gold-dark fill-gold-default" />
                      Destacar na página inicial (Home)
                    </span>
                    <span className="text-[10px] text-charcoal/60 block">
                      Aparecerá nos 6 cards de destaque na página inicial da loja.
                    </span>
                  </div>
                </label>

                {newCategoryFeatured && (
                  <div className="pt-2 border-t border-pink-default/15 flex items-center gap-3">
                    <label className="text-xs font-semibold text-charcoal">
                      Posição inicial desejada:
                    </label>
                    <select
                      value={newCategoryOrder}
                      onChange={(e) => setNewCategoryOrder(Number(e.target.value))}
                      className="px-3 py-1.5 bg-white border border-pink-default/30 rounded-xl text-xs font-bold text-charcoal focus:outline-none focus:border-gold-default cursor-pointer"
                    >
                      {[1, 2, 3, 4, 5, 6].map((num) => (
                        <option key={num} value={num}>
                          Posição #{num}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Lado Direito: Prévia Automática da Arte Vetorial (Substitui campo de upload de imagem) */}
            <div className="space-y-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-charcoal">
                Identidade Visual Vetorial (Automática)
              </label>

              <div className="p-6 bg-gradient-to-b from-offwhite via-white to-pink-light/20 rounded-2xl border border-pink-default/20 flex flex-col items-center justify-center text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-white border border-pink-default/20 flex items-center justify-center text-gold-dark shadow-xs">
                  <CategoryArtworkIcon
                    frameType={getCategoryFrameType({ name: newCategoryName })}
                    className="w-8 h-8 stroke-current"
                  />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gold-dark bg-gold-light/50 px-2.5 py-0.5 rounded-full inline-block">
                    Desenho Atribuído: {getCategoryFrameType({ name: newCategoryName })}
                  </span>
                  <p className="font-serif font-bold text-charcoal text-sm mt-1">
                    {newCategoryName.trim() || "Nome da Categoria"}
                  </p>
                  <p className="text-[11px] text-charcoal/60 mt-1 max-w-xs leading-relaxed">
                    A categoria recebe uma arte vetorial SVG em traços dourados e marfim automaticamente baseada em seu segmento. Não é necessário enviar imagens.
                  </p>
                </div>
              </div>

              {/* Alertas de validação e similaridade */}
              {createFeedback && (
                <div
                  className={`p-3.5 rounded-xl text-xs flex flex-col gap-2 ${
                    createFeedback.type === "error"
                      ? "bg-red-50 text-red-700 border border-red-200"
                      : createFeedback.type === "warning"
                      ? "bg-amber-50 text-amber-900 border border-amber-200"
                      : "bg-green-50 text-green-800 border border-green-200"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {createFeedback.type === "error" && (
                      <AlertTriangle size={15} className="shrink-0 text-red-500 mt-0.5" />
                    )}
                    {createFeedback.type === "warning" && (
                      <AlertTriangle size={15} className="shrink-0 text-amber-600 mt-0.5" />
                    )}
                    {createFeedback.type === "success" && (
                      <CheckCircle2 size={15} className="shrink-0 text-green-600 mt-0.5" />
                    )}
                    <span className="font-medium">{createFeedback.message}</span>
                  </div>

                  {createFeedback.type === "warning" && createFeedback.similarCategory && (
                    <div className="flex items-center gap-2 pt-1 border-t border-amber-200/50">
                      <button
                        onClick={() => handleCreate(true)}
                        className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        Confirmar e Criar Mesmo Assim
                      </button>
                      <button
                        onClick={() => {
                          setNewCategoryName("");
                          setCreateFeedback(null);
                        }}
                        className="px-3 py-1 bg-white border border-amber-300 text-amber-900 rounded-lg text-[11px] font-semibold hover:bg-amber-100/50 transition-colors cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Botões do Rodapé de Criação */}
          <div className="flex items-center gap-3 pt-6 border-t border-pink-default/15 mt-6">
            <button
              onClick={() => handleCreate(false)}
              disabled={isSubmitting || !newCategoryName.trim()}
              className="px-6 py-2.5 bg-charcoal hover:bg-gold-default text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Salvando...</span>
                </>
              ) : (
                <>
                  <Check size={14} />
                  <span>Salvar Categoria</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                setIsCreating(false);
                setNewCategoryName("");
                setNewCategoryDesc("");
                setNewCategoryFeatured(false);
                setCreateFeedback(null);
              }}
              className="px-4 py-2.5 border border-pink-default/20 text-charcoal/70 hover:bg-offwhite rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Barra de Filtros e Busca */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-white p-3.5 rounded-2xl border border-pink-default/20 shadow-2xs">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-charcoal/40" />
          <input
            type="text"
            placeholder="Buscar por nome, slug ou descrição..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-offwhite text-xs pl-9 pr-4 py-2 rounded-xl border border-pink-default/15 focus:outline-none focus:border-gold-default text-charcoal"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setStatusFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              statusFilter === "all"
                ? "bg-gold-light/60 text-gold-dark font-bold"
                : "text-charcoal/60 hover:bg-offwhite"
            }`}
          >
            Todas ({categories.length})
          </button>
          <button
            onClick={() => setStatusFilter("featured")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
              statusFilter === "featured"
                ? "bg-gold-default text-white font-bold"
                : "text-charcoal/60 hover:bg-offwhite"
            }`}
          >
            <Star size={12} className={statusFilter === "featured" ? "fill-white" : ""} />
            <span>Home ({homeFeaturedCategories.length})</span>
          </button>
          <button
            onClick={() => setStatusFilter("active")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              statusFilter === "active"
                ? "bg-green-100 text-green-800 font-bold"
                : "text-charcoal/60 hover:bg-offwhite"
            }`}
          >
            Ativas ({categories.filter((c) => c.active).length})
          </button>
          <button
            onClick={() => setStatusFilter("inactive")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              statusFilter === "inactive"
                ? "bg-gray-200 text-gray-800 font-bold"
                : "text-charcoal/60 hover:bg-offwhite"
            }`}
          >
            Inativas ({categories.filter((c) => !c.active).length})
          </button>
        </div>
      </div>

      {/* Alerta de erro de exclusão */}
      {deleteError && (
        <div className="p-3.5 rounded-xl text-xs bg-red-50 text-red-700 border border-red-200 flex items-start justify-between">
          <div className="flex items-start gap-2">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>{deleteError}</span>
          </div>
          <button onClick={() => setDeleteError(null)} className="p-1 hover:text-red-900 cursor-pointer">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Tabela de Categorias */}
      <div className="bg-white rounded-3xl border border-pink-default/20 overflow-hidden shadow-xs">
        <div 
          className="overflow-x-auto no-scrollbar"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          <table className="w-full text-left text-xs">
            <thead className="bg-offwhite text-charcoal/60 uppercase tracking-widest text-[10px] font-bold border-b border-pink-default/15">
              <tr>
                <th className="px-5 py-4 w-16">Arte</th>
                <th className="px-5 py-4">Categoria & Detalhes</th>
                <th className="px-4 py-4 text-center min-w-[210px]">Destaque na Home</th>
                <th className="px-4 py-4 text-center">Produtos</th>
                <th className="px-4 py-4 text-center">Status</th>
                <th className="px-5 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pink-default/10">
              {loading ? (
                Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-5 py-4">
                        <div className="w-10 h-10 bg-gray-200 rounded-xl" />
                      </td>
                      <td className="px-5 py-4">
                        <div className="h-4 bg-gray-200 rounded w-36 mb-1" />
                        <div className="h-3 bg-gray-200 rounded w-24" />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="h-6 bg-gray-200 rounded-full w-28 mx-auto" />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="h-4 bg-gray-200 rounded w-8 mx-auto" />
                      </td>
                      <td className="px-4 py-4 text-center">
                        <div className="h-5 bg-gray-200 rounded-full w-14 mx-auto" />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="h-6 bg-gray-200 rounded w-20 ml-auto" />
                      </td>
                    </tr>
                  ))
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-charcoal/50">
                    Nenhuma categoria encontrada para os critérios selecionados.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((cat) => {
                  const isDeleting = deleteConfirmId === cat.id;
                  const productCount = cat.productCount || 0;
                  const isBeingDragged = draggedCatId === cat.id;
                  const isDragTarget = dragOverCatId === cat.id;
                  const isFeatured = Boolean(cat.is_featured_home);
                  const currentFeaturedIndex = isFeatured
                    ? homeFeaturedCategories.findIndex((c) => c.id === cat.id)
                    : -1;
                  const currentOrderNum = isFeatured ? (cat.home_order || currentFeaturedIndex + 1) : 0;

                  return (
                    <tr
                      key={cat.id}
                      draggable={isFeatured}
                      onDragStart={(e) => isFeatured && handleDragStart(e, cat.id)}
                      onDragOver={(e) => isFeatured && handleDragOver(e, cat.id)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => isFeatured && handleDrop(e, cat.id)}
                      className={`hover:bg-pink-light/20 transition-all ${
                        !cat.active ? "opacity-65 bg-gray-50/50" : ""
                      } ${isBeingDragged ? "opacity-30 bg-gold-light/20" : ""} ${
                        isDragTarget ? "border-y-2 border-gold-default bg-gold-light/30" : ""
                      }`}
                    >
                      {/* Miniatura da Arte Vetorial (Substitui imagem rasterizada) */}
                      <td className="px-5 py-3.5">
                        <div
                          onClick={() => openEditModal(cat)}
                          className="cursor-pointer"
                          title={`Arte vetorial: ${getCategoryFrameType(cat)}`}
                        >
                          <CategoryArtworkThumbnail category={cat} size="md" />
                        </div>
                      </td>

                      {/* Nome, Slug e Descrição */}
                      <td className="px-5 py-3.5 max-w-xs">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-charcoal text-xs">{cat.name}</span>
                          <span className="text-[10px] text-charcoal/40 font-mono">({cat.slug})</span>
                        </div>
                        {cat.description && (
                          <p className="text-[11px] text-charcoal/60 line-clamp-1 mt-0.5" title={cat.description}>
                            {cat.description}
                          </p>
                        )}
                      </td>

                      {/* Destaque na Home & Reordenação Direta */}
                      <td className="px-4 py-3.5 text-center">
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                          {/* Botão de Ativação / Desativação Direta */}
                          <button
                            type="button"
                            onClick={() => handleToggleHomeFeatured(cat)}
                            disabled={isSubmitting}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer min-h-[34px] ${
                              isFeatured
                                ? "bg-gold-light/70 text-gold-dark border border-gold-default/40 shadow-2xs hover:bg-gold-light"
                                : "bg-gray-100 text-charcoal/60 hover:bg-gold-light/30 hover:text-gold-dark border border-transparent"
                            }`}
                            title={
                              isFeatured
                                ? `Atualmente na posição #${currentOrderNum}. Clique para desativar da Home.`
                                : "Clique para ativar destaque na página inicial"
                            }
                          >
                            <Star
                              size={13}
                              className={isFeatured ? "fill-gold-default text-gold-dark" : "text-charcoal/40"}
                            />
                            <span>{isFeatured ? `Destaque #${currentOrderNum}` : "Ativar Destaque"}</span>
                          </button>

                          {/* Seletor e Controles de Posição (Mobile, Toque e Desktop) */}
                          {isFeatured && (
                            <div className="inline-flex items-center gap-1 bg-offwhite p-1 rounded-xl border border-pink-default/20">
                              {/* Seletor dropdown acessível para toque */}
                              <select
                                aria-label={`Alterar posição da categoria ${cat.name}`}
                                value={currentOrderNum}
                                onChange={(e) => handleMoveFeatured(cat, Number(e.target.value))}
                                disabled={isSubmitting}
                                className="bg-white border border-pink-default/30 rounded-lg text-[10px] font-bold text-charcoal px-1.5 py-1 focus:outline-none focus:border-gold-default cursor-pointer min-h-[30px]"
                                title="Selecionar nova posição"
                              >
                                {Array.from({ length: totalFeaturedCount }, (_, i) => i + 1).map((pos) => (
                                  <option key={pos} value={pos}>
                                    #{pos}
                                  </option>
                                ))}
                              </select>

                              {/* Botão Mover para Cima */}
                              <button
                                type="button"
                                aria-label="Mover para cima"
                                disabled={isSubmitting || currentOrderNum <= 1}
                                onClick={() => handleMoveFeatured(cat, currentOrderNum - 1)}
                                className="p-1 rounded text-charcoal/50 hover:text-gold-dark hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                title="Mover para cima"
                              >
                                <ChevronUp size={14} />
                              </button>

                              {/* Botão Mover para Baixo */}
                              <button
                                type="button"
                                aria-label="Mover para baixo"
                                disabled={isSubmitting || currentOrderNum >= totalFeaturedCount}
                                onClick={() => handleMoveFeatured(cat, currentOrderNum + 1)}
                                className="p-1 rounded text-charcoal/50 hover:text-gold-dark hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                                title="Mover para baixo"
                              >
                                <ChevronDown size={14} />
                              </button>

                              {/* Alça de Arraste (Desktop) */}
                              <div
                                className="hidden sm:flex items-center justify-center text-charcoal/30 hover:text-gold-dark px-1 cursor-grab active:cursor-grabbing"
                                title="Arrastar para reordenar"
                              >
                                <GripVertical size={13} />
                              </div>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Quantidade de Produtos */}
                      <td className="px-4 py-3.5 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            productCount > 0
                              ? "bg-pink-light/60 text-charcoal/80"
                              : "bg-gray-100 text-charcoal/40"
                          }`}
                        >
                          <Package size={11} />
                          <span>{productCount}</span>
                        </span>
                      </td>

                      {/* Status Ativa / Inativa */}
                      <td className="px-4 py-3.5 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            cat.active
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-200 text-gray-600"
                          }`}
                        >
                          {cat.active ? <Eye size={10} /> : <EyeOff size={10} />}
                          <span>{cat.active ? "Ativa" : "Inativa"}</span>
                        </span>
                      </td>

                      {/* Ações */}
                      <td className="px-5 py-3.5 text-right">
                        {isDeleting ? (
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-[10px] text-red-600 font-bold">
                              Excluir?
                            </span>
                            <button
                              onClick={() => handleDelete(cat.id)}
                              disabled={isSubmitting}
                              className="px-2 py-1 bg-red-600 text-white rounded-lg text-[10px] font-bold hover:bg-red-700 transition-colors cursor-pointer"
                            >
                              Sim
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-1 bg-gray-100 text-charcoal/70 rounded-lg text-[10px] hover:bg-gray-200 transition-colors cursor-pointer"
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Alternar Ativo/Inativo */}
                            <button
                              onClick={() => handleToggleActive(cat)}
                              disabled={isSubmitting}
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                cat.active
                                  ? "text-charcoal/50 hover:text-amber-600 hover:bg-amber-50 border-transparent hover:border-amber-200"
                                  : "text-charcoal/50 hover:text-green-600 hover:bg-green-50 border-transparent hover:border-green-200"
                              }`}
                              title={cat.active ? "Desativar Categoria" : "Ativar Categoria"}
                            >
                              {cat.active ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>

                            {/* Editar Completo (Modal) */}
                            <button
                              onClick={() => openEditModal(cat)}
                              className="p-1.5 text-charcoal/50 hover:text-gold-default hover:bg-pink-light/40 rounded-lg border border-transparent hover:border-pink-default/20 transition-colors cursor-pointer"
                              title="Editar Categoria e Destaques"
                            >
                              <Edit2 size={14} />
                            </button>

                            {/* Excluir Categoria */}
                            <button
                              onClick={() => {
                                if (productCount > 0) {
                                  setDeleteError(
                                    `A categoria "${cat.name}" possui ${productCount} produto(s) associado(s). Para segurança do catálogo, desative a categoria ao invés de excluí-la.`
                                  );
                                } else {
                                  setDeleteConfirmId(cat.id);
                                  setDeleteError(null);
                                }
                              }}
                              className="p-1.5 text-charcoal/40 hover:text-red-500 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-100 transition-colors cursor-pointer"
                              title={
                                productCount > 0
                                  ? "Possui produtos associados (desative em vez de excluir)"
                                  : "Excluir Categoria"
                              }
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Edição Completa da Categoria (Sem campo de upload de imagem) */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-charcoal/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-xl border border-pink-default/30 space-y-6 my-8 text-left">
            {/* Cabeçalho do Modal */}
            <div className="flex items-center justify-between border-b border-pink-default/15 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-gold-dark bg-gold-light/40 px-2.5 py-0.5 rounded-full">
                  Configuração de Categoria
                </span>
                <h3 className="font-serif text-xl font-bold text-charcoal mt-1">
                  Editar Categoria: {editingCategory.name}
                </h3>
              </div>
              <button
                onClick={closeEditModal}
                className="text-charcoal/40 hover:text-charcoal p-1.5 rounded-xl hover:bg-offwhite transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Alerta de Erro no Modal */}
            {editModalError && (
              <div className="p-3.5 rounded-xl text-xs bg-red-50 text-red-700 border border-red-200 flex items-start gap-2">
                <AlertTriangle size={15} className="shrink-0 text-red-500 mt-0.5" />
                <span>{editModalError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Lado Esquerdo: Identidade Visual Vetorial (Substitui upload de foto) */}
              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal">
                  Arte Vetorial Exclusiva
                </label>

                <div className="aspect-video w-full rounded-2xl bg-gradient-to-br from-offwhite via-white to-pink-light/30 border border-pink-default/20 flex flex-col items-center justify-center p-6 text-center space-y-2 shadow-2xs">
                  <div className="w-14 h-14 rounded-2xl bg-white border border-pink-default/15 flex items-center justify-center text-gold-dark shadow-2xs">
                    <CategoryArtworkIcon
                      frameType={getCategoryFrameType({ name: editName || editingCategory.name })}
                      className="w-7 h-7 stroke-current"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-gold-dark bg-gold-light/50 px-2 py-0.5 rounded-md inline-block">
                      {getCategoryFrameType({ name: editName || editingCategory.name })}
                    </span>
                    <p className="text-[11px] text-charcoal/60 mt-1 max-w-[200px] leading-tight">
                      Apresentação vetorial minimalista em alta definição, sem fotos rasterizadas.
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-pink-light/20 rounded-xl border border-pink-default/15 text-[11px] text-charcoal/70">
                  <span className="font-bold block text-charcoal">Identidade Padronizada:</span>
                  Todas as categorias na loja utilizam traços finos em dourado sobre fundo creme suave, transmitindo acabamento profissional e sofisticado.
                </div>
              </div>

              {/* Lado Direito: Nome, Descrição e Status */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
                    Nome da Categoria *
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-offwhite border border-pink-default/20 rounded-xl focus:outline-none focus:border-gold-default text-xs text-charcoal"
                  />
                  <span className="text-[10px] text-charcoal/50 block mt-1">
                    Slug: <code className="font-mono text-charcoal/80">{generateSlug(editName)}</code>
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
                    Descrição Curta da Categoria
                  </label>
                  <textarea
                    rows={3}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Descrição da categoria..."
                    className="w-full px-3.5 py-2.5 bg-offwhite border border-pink-default/20 rounded-xl focus:outline-none focus:border-gold-default text-xs text-charcoal resize-none"
                  />
                </div>

                {/* Status Ativa / Inativa */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1.5">
                    Status da Categoria
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditActive(true)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        editActive
                          ? "bg-green-100 text-green-800 border border-green-300"
                          : "bg-offwhite text-charcoal/50 border border-pink-default/20"
                      }`}
                    >
                      Ativa
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditActive(false)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        !editActive
                          ? "bg-gray-200 text-charcoal border border-gray-300"
                          : "bg-offwhite text-charcoal/50 border border-pink-default/20"
                      }`}
                    >
                      Inativa
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Bloco de Configuração de Destaque na Home */}
            <div className="p-4 bg-gradient-to-r from-gold-light/20 to-pink-light/20 rounded-2xl border border-gold-default/20 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editIsFeatured}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    if (checked) {
                      const otherFeatured = categories.filter(
                        (c) => c.id !== editingCategory.id && c.is_featured_home
                      );
                      if (otherFeatured.length >= 6) {
                        setEditModalError(
                          "Limite atingido: a página inicial já possui 6 categorias destacadas. Desative uma categoria antes de adicionar outra."
                        );
                        return;
                      }
                    }
                    setEditIsFeatured(checked);
                    setEditModalError(null);
                  }}
                  className="w-4 h-4 text-gold-default rounded border-gray-300 focus:ring-gold-default cursor-pointer mt-0.5"
                />
                <div>
                  <span className="text-xs font-bold text-charcoal flex items-center gap-1.5">
                    <Star size={13} className="text-gold-dark fill-gold-default" />
                    Destacar na página inicial (Home)
                  </span>
                  <span className="text-[11px] text-charcoal/65 block mt-0.5">
                    Exibe este card na seção "Navegar pelas Categorias" (limite total de 6 categorias).
                  </span>
                </div>
              </label>

              {editIsFeatured && (
                <div className="pt-3 border-t border-gold-default/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-bold text-charcoal">
                    Ordem de Exibição na Home:
                  </span>

                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5, 6].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setEditHomeOrder(num)}
                        className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          editHomeOrder === num
                            ? "bg-gold-default text-white shadow-xs scale-105"
                            : "bg-white text-charcoal/70 border border-gold-default/30 hover:bg-gold-light/40"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Ações do Modal */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-pink-default/15">
              <button
                type="button"
                onClick={closeEditModal}
                className="px-5 py-2.5 border border-pink-default/25 text-charcoal/70 hover:bg-offwhite rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleSaveModalEdit}
                disabled={isSubmitting || !editName.trim()}
                className="px-6 py-2.5 bg-gold-default hover:bg-gold-dark text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-sm"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Salvando...</span>
                  </>
                ) : (
                  <>
                    <Check size={14} />
                    <span>Salvar Alterações</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
