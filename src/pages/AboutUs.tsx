import { motion } from "motion/react";
import {
  Sparkles,
  Heart,
  CheckCircle,
  Star,
  Truck,
  Award,
  ArrowRight,
  ShoppingBag,
  MessageCircle,
} from "lucide-react";

interface AboutUsProps {
  onNavigate: (view: string) => void;
}

export default function AboutUs({ onNavigate }: AboutUsProps) {
  const advantages = [
    {
      title: "Personalização que combina com você",
      desc: "Cores, nomes, frases e detalhes personalizados para criar produtos que estejam em harmonia com a proposta do seu evento.",
      icon: <Sparkles size={20} />,
    },
    {
      title: "Atendimento próximo e atencioso",
      desc: "Victória acompanha cada pedido com atenção, ajudando você a esclarecer dúvidas e definir os detalhes da sua personalização.",
      icon: <Heart size={20} />,
    },
    {
      title: "Cuidado em cada detalhe",
      desc: "Preparamos nossos produtos com dedicação, valorizando os acabamentos e a apresentação de cada peça, desde a papelaria até as lembrancinhas.",
      icon: <CheckCircle size={20} />,
    },
    {
      title: "Variedade para momentos especiais",
      desc: "Reunimos diferentes opções de papelaria personalizada, velas, terços, topos de bolo, lembrancinhas e acessórios para tornar sua celebração ainda mais especial.",
      icon: <Star size={20} />,
    },
    {
      title: "Compromisso com seu pedido",
      desc: "Cada encomenda recebe atenção durante as etapas de preparação e embalagem, buscando garantir que seus produtos cheguem em boas condições até você.",
      icon: <Truck size={20} />,
    },
    {
      title: "Criatividade e identidade",
      desc: "Buscamos transformar suas referências e ideias em detalhes personalizados, respeitando o estilo de cada cliente e a identidade de cada celebração.",
      icon: <Award size={20} />,
    },
  ];

  return (
    <div className="bg-white text-left min-h-screen">
      {/* Main Hero & History Section */}
      <section id="quem-somos" className="py-12 sm:py-20 relative overflow-hidden">
        {/* Background decorative artwork */}
        <div className="absolute inset-0 pointer-events-none opacity-40">
          <div className="absolute -top-16 left-1/3 w-80 h-80 rounded-full bg-pink-light/50 blur-3xl" />
          <div className="absolute top-1/2 right-10 w-96 h-96 rounded-full bg-gold-light/40 blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header Title */}
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
            <span className="text-[11px] uppercase tracking-[0.22em] text-gold-dark font-bold bg-gold-light/60 px-4 py-1.5 rounded-full border border-gold-default/20">
              Nossa História &amp; Propósito
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl text-charcoal font-bold mt-4 tracking-wide leading-tight">
              Quem Somos
            </h1>
            <div className="w-16 h-0.5 bg-gold-default/60 mx-auto mt-4 rounded-full" />
            <p className="text-charcoal/70 text-xs sm:text-sm mt-3 font-medium">
              Conheça a história e o coração por trás de cada detalhe da Oficina do Sim.
            </p>
          </div>

          {/* Narrative Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-offwhite rounded-3xl p-6 sm:p-12 border-2 border-[#D49A7A] shadow-[0_8px_30px_rgba(212,154,122,0.15)] space-y-5 sm:space-y-6 text-charcoal/85 text-sm sm:text-base leading-relaxed text-justify sm:text-center"
          >
            <p>
              A Oficina do Sim nasceu da amizade entre duas amigas e de um propósito que acreditamos ter sido colocado por Deus em nossos corações.
            </p>
            <p>
              Sempre fomos apaixonadas pelo universo dos casamentos e por tudo o que ele representa: amor, união, sonhos e novos começos. Com o tempo, percebemos que poderíamos transformar essa paixão em algo maior, criando um espaço onde os noivos encontrassem os detalhes que tornam esse momento ainda mais especial.
            </p>
            <p>
              Foi dessa união de amizade, fé e propósito que surgiu a Oficina do Sim. Nosso desejo é reunir em um só lugar produtos cuidadosamente selecionados para ajudar a compor cada etapa do grande dia, desde os kits para padrinhos até as lembrancinhas e todos os detalhes que fazem a diferença.
            </p>
            <p>
              Mais do que vender produtos, queremos fazer parte de histórias. Acreditamos que cada casamento é único e que os pequenos detalhes carregam grandes significados. Por isso, trabalhamos com carinho, dedicação e amor em tudo o que fazemos.
            </p>
            <p>
              Para nós, a Oficina do Sim não é apenas uma empresa. É a realização de um sonho, uma oportunidade de servir pessoas e um propósito que Deus confiou às nossas vidas.
            </p>
            <p className="font-serif font-bold text-gold-dark text-base sm:text-xl pt-2 text-center italic">
              &ldquo;Seja bem-vindo à Oficina do Sim. Será uma alegria fazer parte do seu grande dia.&rdquo;
            </p>
          </motion.div>

          {/* Assinatura Textual Oficial em duas linhas */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mt-10 sm:mt-12 text-center"
          >
            <div className="inline-flex items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto">
              <span className="w-8 sm:w-16 h-px bg-gold-default/40 shrink-0" />
              <div className="flex flex-col items-center justify-center gap-1">
                <span className="font-serif text-xs sm:text-sm md:text-base text-charcoal/85 uppercase tracking-[0.18em] font-semibold whitespace-nowrap">
                  VICTÓRIA &amp; DANIELE
                </span>
                <span className="font-serif text-[11px] sm:text-xs md:text-sm text-gold-dark uppercase tracking-[0.22em] font-medium whitespace-nowrap">
                  OFICINA DO SIM
                </span>
              </div>
              <span className="w-8 sm:w-16 h-px bg-gold-default/40 shrink-0" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Nossos Valores / Diferenciais */}
      <section className="py-16 sm:py-20 bg-pink-light/35 border-t border-b border-pink-default/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
            <span className="text-[11px] uppercase tracking-[0.22em] text-gold-dark font-bold bg-gold-light/60 px-4 py-1.5 rounded-full border border-gold-default/20">
              Nossos Valores
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-charcoal font-semibold mt-3.5 tracking-wide">
              Por que escolher a Oficina do Sim?
            </h2>
            <p className="text-charcoal/70 text-xs sm:text-sm mt-3 leading-relaxed">
              Mais do que produtos personalizados, oferecemos atenção a cada escolha, cuidado em cada acabamento e dedicação para que cada detalhe combine com a sua celebração.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
            {advantages.map((adv, idx) => (
              <motion.div
                key={adv.title}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08, duration: 0.4 }}
                className="bg-white p-5 sm:p-6 rounded-2xl border border-pink-default/25 text-left flex gap-3.5 shadow-xs hover:border-gold-default/40 transition-all duration-300 h-full"
              >
                <div className="w-10 h-10 rounded-xl bg-pink-light/60 flex items-center justify-center text-gold-dark shrink-0 border border-pink-default/15 shadow-2xs mt-0.5">
                  {adv.icon}
                </div>
                <div className="space-y-1">
                  <h3 className="font-serif text-sm sm:text-base font-bold text-charcoal leading-snug">
                    {adv.title}
                  </h3>
                  <p className="text-xs text-charcoal/75 leading-relaxed">
                    {adv.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Action CTA Block */}
      <section className="py-14 sm:py-18 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h3 className="font-serif text-2xl sm:text-3xl text-charcoal font-semibold">
            Pronto para transformar seu grande dia?
          </h3>
          <p className="text-charcoal/75 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            Navegue pelo nosso catálogo de produtos artesanais ou entre em contato diretamente com nossa equipe para tirar dúvidas sobre personalizações.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <button
              onClick={() => onNavigate("shop")}
              className="w-full sm:w-auto px-6 py-3.5 bg-gold-default hover:bg-gold-dark text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag size={15} />
              <span>Ver Nossos Produtos</span>
            </button>

            <a
              href="https://wa.me/5514997383526?text=Ol%C3%A1!%20Vim%20pela%20p%C3%A1gina%20Quem%20Somos%20e%20gostaria%20de%20conversar%20sobre%20o%20meu%20casamento."
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-offwhite border border-pink-default/30 text-charcoal text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle size={15} className="text-[#25D366]" />
              <span>Falar no WhatsApp</span>
            </a>

            <button
              onClick={() => onNavigate("home")}
              className="w-full sm:w-auto px-5 py-3.5 text-xs font-semibold text-charcoal/70 hover:text-charcoal transition-colors cursor-pointer"
            >
              Voltar ao Início
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
