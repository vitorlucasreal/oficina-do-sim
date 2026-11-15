import { useState, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, RotateCcw, Send, CheckCircle2, Copy, Check, Mail, AlertCircle, ShieldAlert } from "lucide-react";

interface ReturnsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STORE_EMAIL = "atendimento.oficinadosim@gmail.com";

// Mask helpers
function maskCPF(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
}

function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits.length > 0 ? `(${digits}` : "";
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

function validateCPFDigits(cpf: string): boolean {
  const clean = cpf.replace(/\D/g, "");
  if (clean.length !== 11) return false;
  // All same digits
  if (/^(\d)\1+$/.test(clean)) return false;
  return true;
}

export default function ReturnsModal({ isOpen, onClose }: ReturnsModalProps) {
  const [type, setType] = useState<"Troca" | "Devolução">("Troca");
  const [fullName, setFullName] = useState("");
  const [cpf, setCpf] = useState("");
  const [purchasedItem, setPurchasedItem] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [orderNumber, setOrderNumber] = useState("");

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isCopied, setIsCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const errs: { [key: string]: string } = {};

    if (!fullName.trim() || fullName.trim().length < 3) {
      errs.fullName = "Por favor, informe seu nome completo.";
    }

    const cleanCpf = cpf.replace(/\D/g, "");
    if (!cleanCpf) {
      errs.cpf = "O CPF é obrigatório.";
    } else if (!validateCPFDigits(cpf)) {
      errs.cpf = "Por favor, digite um CPF válido com 11 dígitos.";
    }

    if (!purchasedItem.trim()) {
      errs.purchasedItem = "Informe qual item você comprou e deseja trocar/devolver.";
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (!cleanPhone) {
      errs.phone = "O telefone/WhatsApp de contato é obrigatório.";
    } else if (cleanPhone.length < 10) {
      errs.phone = "Informe um telefone válido com DDD (mínimo 10 dígitos).";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const getFormattedEmailBody = () => {
    return [
      `Solicitação de ${type} - Oficina do Sim`,
      `--------------------------------------------------`,
      `Tipo: ${type}`,
      `Nome Completo: ${fullName.trim()}`,
      `CPF: ${cpf.trim()}`,
      `Telefone/WhatsApp: ${phone.trim()}`,
      orderNumber.trim() ? `Número do Pedido: ${orderNumber.trim()}` : null,
      `Item Comprado: ${purchasedItem.trim()}`,
      reason.trim() ? `Motivo / Detalhes: ${reason.trim()}` : null,
      `--------------------------------------------------`,
      `Mensagem gerada através da central de Trocas & Devoluções da Oficina do Sim.`,
    ]
      .filter(Boolean)
      .join("\n");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const subject = encodeURIComponent(`[Oficina do Sim] Solicitação de ${type} - ${fullName.trim()}`);
    const bodyText = encodeURIComponent(getFormattedEmailBody());
    const mailtoUrl = `mailto:${STORE_EMAIL}?subject=${subject}&body=${bodyText}`;

    // Mark as submitted to show helper screen and options
    setSubmitted(true);

    // Open user's email client
    window.location.href = mailtoUrl;
  };

  const handleCopy = () => {
    const text = getFormattedEmailBody();
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 3000);
  };

  const handleReset = () => {
    setSubmitted(false);
    setErrors({});
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-charcoal/50 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white rounded-3xl w-full max-w-xl max-h-[92vh] overflow-y-auto shadow-2xl relative z-10 border border-pink-default/20 text-left my-auto p-6 sm:p-8"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Fechar solicitação"
            className="absolute top-4 right-4 p-2 rounded-full bg-offwhite hover:bg-pink-light/40 text-charcoal/70 hover:text-charcoal transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gold-light/60 border border-gold-default/25 flex items-center justify-center text-gold-dark shrink-0">
              <RotateCcw size={22} />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest text-gold-dark font-bold bg-gold-light/60 px-2.5 py-0.5 rounded-full border border-gold-default/20">
                Atendimento Institucional
              </span>
              <h2 className="font-serif text-2xl font-bold text-charcoal mt-1">
                Trocas &amp; Devoluções
              </h2>
            </div>
          </div>

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs sm:text-sm text-charcoal/75 leading-relaxed">
                Preencha os dados abaixo para iniciar sua solicitação. Os dados serão formatados diretamente para o e-mail oficial da nossa equipe:{" "}
                <strong className="text-charcoal font-semibold">{STORE_EMAIL}</strong>.
              </p>

              {/* 1. Tipo (Troca ou Devolução) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-2">
                  Tipo de Solicitação <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                      type === "Troca"
                        ? "border-gold-default bg-gold-light/40 text-gold-dark ring-2 ring-gold-default/20"
                        : "border-pink-default/20 bg-offwhite text-charcoal/70 hover:border-pink-default/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="return-type"
                      value="Troca"
                      checked={type === "Troca"}
                      onChange={() => setType("Troca")}
                      className="sr-only"
                    />
                    <RotateCcw size={15} />
                    <span>Quero Trocar</span>
                  </label>

                  <label
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                      type === "Devolução"
                        ? "border-gold-default bg-gold-light/40 text-gold-dark ring-2 ring-gold-default/20"
                        : "border-pink-default/20 bg-offwhite text-charcoal/70 hover:border-pink-default/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="return-type"
                      value="Devolução"
                      checked={type === "Devolução"}
                      onChange={() => setType("Devolução")}
                      className="sr-only"
                    />
                    <RotateCcw size={15} className="rotate-180" />
                    <span>Quero Devolver</span>
                  </label>
                </div>
              </div>

              {/* 2. Nome completo */}
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Nome Completo <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Seu nome completo"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: "" }));
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-offwhite/50 text-sm text-charcoal outline-none transition-colors ${
                    errors.fullName ? "border-red-400 focus:border-red-500" : "border-pink-default/25 focus:border-gold-default"
                  }`}
                />
                {errors.fullName && <p className="text-[11px] text-red-500 mt-1">{errors.fullName}</p>}
              </div>

              {/* Grid: CPF + Telefone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* 3. CPF com máscara */}
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    CPF <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="000.000.000-00"
                    maxLength={14}
                    value={cpf}
                    onChange={(e) => {
                      setCpf(maskCPF(e.target.value));
                      if (errors.cpf) setErrors((prev) => ({ ...prev, cpf: "" }));
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-offwhite/50 text-sm text-charcoal outline-none transition-colors ${
                      errors.cpf ? "border-red-400 focus:border-red-500" : "border-pink-default/25 focus:border-gold-default"
                    }`}
                  />
                  {errors.cpf && <p className="text-[11px] text-red-500 mt-1">{errors.cpf}</p>}
                </div>

                {/* 5. Telefone com máscara */}
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    Telefone / WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    placeholder="(00) 00000-0000"
                    maxLength={15}
                    value={phone}
                    onChange={(e) => {
                      setPhone(maskPhone(e.target.value));
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border bg-offwhite/50 text-sm text-charcoal outline-none transition-colors ${
                      errors.phone ? "border-red-400 focus:border-red-500" : "border-pink-default/25 focus:border-gold-default"
                    }`}
                  />
                  {errors.phone && <p className="text-[11px] text-red-500 mt-1">{errors.phone}</p>}
                </div>
              </div>

              {/* 4. Item comprado */}
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Item Comprado <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Ex: Caixa de Padrinho Elegance, Vela Aromática..."
                  value={purchasedItem}
                  onChange={(e) => {
                    setPurchasedItem(e.target.value);
                    if (errors.purchasedItem) setErrors((prev) => ({ ...prev, purchasedItem: "" }));
                  }}
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-offwhite/50 text-sm text-charcoal outline-none transition-colors ${
                    errors.purchasedItem ? "border-red-400 focus:border-red-500" : "border-pink-default/25 focus:border-gold-default"
                  }`}
                />
                {errors.purchasedItem && <p className="text-[11px] text-red-500 mt-1">{errors.purchasedItem}</p>}
              </div>

              {/* Número do Pedido (opcional) */}
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Número do Pedido <span className="text-charcoal/40 text-[11px] font-normal">(opcional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Ex: #1234 ou código recebido"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-default/25 bg-offwhite/50 text-sm text-charcoal outline-none focus:border-gold-default transition-colors"
                />
              </div>

              {/* Motivo / Detalhes */}
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Motivo da Solicitação <span className="text-charcoal/40 text-[11px] font-normal">(opcional)</span>
                </label>
                <textarea
                  placeholder="Explique o que ocorreu com a peça ou se deseja trocar de modelo/tamanho..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-default/25 bg-offwhite/50 text-sm text-charcoal outline-none focus:border-gold-default transition-colors resize-none"
                />
              </div>

              {/* Explicação de abertura de e-mail com quebra segura de texto */}
              <div className="bg-pink-light/35 border border-pink-default/25 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-charcoal/80 w-full min-w-0">
                <Mail size={16} className="text-gold-dark shrink-0 mt-0.5" />
                <p className="leading-relaxed min-w-0 flex-1 [overflow-wrap:anywhere] break-words">
                  Ao clicar em <strong>Enviar Solicitação</strong>, seu aplicativo de e-mail padrão será aberto com todos os dados preenchidos para envio direto à nossa equipe em <strong className="text-charcoal font-bold inline [overflow-wrap:anywhere] break-all sm:break-normal">{STORE_EMAIL}</strong>.
                </p>
              </div>

              {/* Submit CTA */}
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="submit"
                  className="w-full sm:flex-1 py-3 px-6 bg-gold-default hover:bg-gold-dark text-white text-xs uppercase tracking-widest font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send size={15} />
                  <span>Enviar Solicitação via E-mail</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto py-3 px-5 border border-pink-default/25 hover:bg-offwhite text-charcoal/70 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            /* Tela após submissão: link de e-mail aberto + cópia caso necessário */
            <div className="space-y-5 text-center py-2">
              <div className="w-16 h-16 rounded-full bg-green-100 border border-green-200 flex items-center justify-center text-green-700 mx-auto">
                <CheckCircle2 size={32} />
              </div>

              <div className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-charcoal">
                  Solicitação Pronta para Envio
                </h3>
                <p className="text-xs sm:text-sm text-charcoal/75 max-w-md mx-auto leading-relaxed min-w-0 [overflow-wrap:anywhere] break-words">
                  Seu cliente de e-mail foi acionado com a mensagem formatada para{" "}
                  <strong className="text-charcoal font-bold [overflow-wrap:anywhere] break-all sm:break-normal">{STORE_EMAIL}</strong>.
                </p>
              </div>

              {/* Box com o texto gerado */}
              <div className="bg-offwhite p-4 rounded-2xl border border-pink-default/20 text-left font-mono text-xs text-charcoal/80 whitespace-pre-wrap max-h-48 overflow-y-auto">
                {getFormattedEmailBody()}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  onClick={handleCopy}
                  className="w-full sm:w-auto px-4 py-2.5 bg-offwhite hover:bg-pink-light/50 border border-pink-default/30 rounded-xl text-xs font-bold text-charcoal transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isCopied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                  <span>{isCopied ? "Copiado para a área de transferência!" : "Copiar texto da mensagem"}</span>
                </button>

                <a
                  href={`mailto:${STORE_EMAIL}?subject=${encodeURIComponent(`[Oficina do Sim] Solicitação de ${type} - ${fullName.trim()}`)}&body=${encodeURIComponent(getFormattedEmailBody())}`}
                  className="w-full sm:w-auto px-4 py-2.5 bg-gold-default hover:bg-gold-dark text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Mail size={14} />
                  <span>Reabrir E-mail</span>
                </a>
              </div>

              <div className="pt-4 border-t border-pink-default/15 flex justify-center gap-4">
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-xs text-gold-dark hover:underline cursor-pointer"
                >
                  Preencher nova solicitação
                </button>
                <span className="text-charcoal/30">&bull;</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs text-charcoal/70 hover:text-charcoal font-semibold cursor-pointer"
                >
                  Fechar janela
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
