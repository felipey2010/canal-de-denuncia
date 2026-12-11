import { PublicShell } from "@/components/public-shell";
import { ROUTES } from "@/constants/routes";
import {
  BadgeCheck,
  CircleCheck,
  ClipboardCheck,
  EyeOff,
  FileText,
  HeartHandshake,
  Lightbulb,
  LockKeyhole,
  MessageCircleWarning,
  MessageSquareText,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  ThumbsUp,
} from "lucide-react";
import Link from "next/link";

const commitments = [
  {
    icon: EyeOff,
    title: "Privacidade sob seu controle",
    text: "Você pode utilizar os canais de forma anônima. Dados de identificação são opcionais.",
  },
  {
    icon: LockKeyhole,
    title: "Informações protegidas",
    text: "O conteúdo é tratado com confidencialidade e acessado somente pela equipe autorizada.",
  },
  {
    icon: ClipboardCheck,
    title: "Tratamento responsável",
    text: "Cada mensagem segue o fluxo adequado, com análise imparcial e encaminhamento ao setor responsável.",
  },
];

const faqs = [
  {
    question: "Qual é a diferença entre Denúncias e Ouvidoria?",
    answer:
      "Use o canal de Denúncias para comunicar suspeitas de irregularidades, assédio, fraude, discriminação ou violações éticas. Use a Ouvidoria para enviar elogios, reclamações sobre serviços, sugestões ou solicitações.",
  },
  {
    question: "Posso utilizar os dois canais de forma anônima?",
    answer:
      "Sim. Na denúncia, nenhum dado pessoal é obrigatório. Na Ouvidoria, você também pode escolher o envio anônimo, mas nesse caso não será possível receber uma resposta individual por e-mail.",
  },
  {
    question: "Como acompanho uma denúncia?",
    answer:
      "Ao concluir o registro, você recebe um protocolo e uma senha exclusivos. Guarde o comprovante: esses dados são necessários para consultar o andamento e não podem ser recuperados.",
  },
  {
    question: "Como recebo uma resposta da Ouvidoria?",
    answer:
      "Se optar por se identificar e informar um e-mail válido, a equipe poderá enviar uma resposta individual após o tratamento da manifestação. Envios anônimos são analisados, mas não permitem contato direto.",
  },
  {
    question: "Posso anexar evidências a uma denúncia?",
    answer:
      "Sim. Você pode enviar documentos, imagens, áudios ou vídeos que contribuam para a análise. Verifique antes se os arquivos contêm metadados que possam revelar sua identidade.",
  },
  {
    question: "Existe proteção contra retaliação?",
    answer:
      "Denúncias feitas de boa-fé devem ser protegidas pela política de não retaliação da organização. Qualquer tentativa de represália deve ser registrada como uma nova ocorrência.",
  },
];

export default function Home() {
  return (
    <PublicShell>
      <section className="hero-grid relative overflow-hidden bg-[#082544] text-white">
        <div className="absolute -right-40 -top-56 size-155 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-52 left-1/3 size-115 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-18 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-24">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tracking-wide text-blue-100">
              <ShieldCheck size={15} /> CANAL DE ESCUTA, INTEGRIDADE E CONFIANÇA
            </div>
            <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              Dois canais.
              <br />
              <span className="text-[#7ddbbf]">Um compromisso: ouvir você.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Registre uma denúncia sobre condutas irregulares ou fale com a Ouvidoria para enviar elogios, reclamações,
              sugestões e solicitações.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href={ROUTES.report}
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-[#082544] shadow-lg transition hover:bg-blue-50"
              >
                <ShieldAlert size={19} /> Fazer uma denúncia
              </Link>
              <Link
                href={ROUTES.ouvidoria}
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 text-sm font-bold text-white transition hover:bg-white/10"
              >
                <MessageSquareText size={19} /> Falar com a Ouvidoria
              </Link>
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm font-medium text-slate-400">
              <LockKeyhole size={15} /> Você pode escolher se deseja se identificar.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:justify-self-end">
            <div className="glass-card-backdrop pointer-events-none absolute -inset-4 rounded-[28px] border border-white/15 bg-white/10 shadow-[0_0_15px_-20px_rgba(0,0,0)] backdrop-blur-md" />
            <div className="relative rounded-3xl bg-white p-6 text-[#14213d] shadow-2xl sm:p-8">
              <div className="flex items-center gap-4 border-b border-slate-100 pb-5">
                <span className="grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <BadgeCheck size={25} />
                </span>
                <div>
                  <p className="text-sm font-bold tracking-widest text-slate-400">ESCOLHA O CANAL CERTO</p>
                  <h2 className="mt-1 text-xl font-extrabold text-[#082544]">Como podemos ouvir você?</h2>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-5">
                  <div className="flex gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-rose-700 shadow-xs">
                      <ShieldAlert size={20} />
                    </span>
                    <div>
                      <h3 className="font-extrabold text-[#082544]">Denúncias</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        Para suspeitas de assédio, fraude, discriminação, corrupção ou outras violações.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
                  <div className="flex gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[#123c69] shadow-xs">
                      <HeartHandshake size={20} />
                    </span>
                    <div>
                      <h3 className="font-extrabold text-[#082544]">Ouvidoria</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        Para elogios, reclamações, sugestões, solicitações e assuntos de atendimento.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-5 rounded-xl bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
                <strong className="text-[#082544]">Ainda está em dúvida?</strong> Veja a comparação completa abaixo
                antes de enviar.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="canais" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-sm font-extrabold tracking-[0.16em] text-[#187b65]">NOSSOS CANAIS</span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#082544] sm:text-4xl">
              Cada situação recebe o tratamento adequado
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Entenda a finalidade de cada canal e escolha o caminho que melhor representa o que você precisa comunicar.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_18px_50px_-35px_rgba(8,37,68,.55)]">
              <div className="border-b border-rose-100 bg-rose-50/70 p-7 sm:p-8">
                <span className="grid size-12 place-items-center rounded-2xl bg-white text-rose-700 shadow-xs">
                  <ShieldAlert size={24} />
                </span>
                <h3 className="mt-5 text-2xl font-extrabold text-[#082544]">Canal de Denúncias</h3>
                <p className="mt-2 text-base leading-7 text-slate-600">
                  Comunique comportamentos ou fatos que possam violar leis, normas internas ou princípios éticos.
                </p>
              </div>
              <div className="p-7 sm:p-8">
                <p className="text-sm font-extrabold uppercase tracking-wide text-slate-400">Use para relatar</p>
                <ul className="mt-4 grid gap-3 text-sm font-semibold text-slate-700 sm:grid-cols-2">
                  {[
                    "Assédio ou discriminação",
                    "Fraude ou corrupção",
                    "Conflito de interesses",
                    "Violação de políticas",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <CircleCheck className="shrink-0 text-rose-600" size={17} /> {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href={ROUTES.report}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[#123c69] px-5 text-sm font-extrabold text-white hover:bg-[#082544]"
                  >
                    <FileText size={17} /> Registrar denúncia
                  </Link>
                  <Link
                    href={ROUTES.track}
                    className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 text-sm font-bold text-[#123c69] hover:bg-slate-50"
                  >
                    <Search size={17} /> Acompanhar denúncia
                  </Link>
                </div>
              </div>
            </article>

            <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_18px_50px_-35px_rgba(8,37,68,.55)]">
              <div className="border-b border-blue-100 bg-blue-50/70 p-7 sm:p-8">
                <span className="grid size-12 place-items-center rounded-2xl bg-white text-[#123c69] shadow-xs">
                  <HeartHandshake size={24} />
                </span>
                <h3 className="mt-5 text-2xl font-extrabold text-[#082544]">Ouvidoria</h3>
                <p className="mt-2 text-base leading-7 text-slate-600">
                  Compartilhe sua experiência, peça apoio ou ajude a empresa a melhorar seus serviços e processos.
                </p>
              </div>
              <div className="p-7 sm:p-8">
                <p className="text-sm font-extrabold uppercase tracking-wide text-slate-400">Use para enviar</p>
                <ul className="mt-4 grid gap-3 text-sm font-semibold text-slate-700 sm:grid-cols-2">
                  {[
                    { icon: ThumbsUp, text: "Elogios" },
                    { icon: MessageCircleWarning, text: "Reclamações" },
                    { icon: Lightbulb, text: "Sugestões" },
                    { icon: MessageSquareText, text: "Solicitações" },
                  ].map(({ icon: Icon, text }) => (
                    <li key={text} className="flex items-center gap-2">
                      <Icon className="shrink-0 text-[#187b65]" size={17} /> {text}
                    </li>
                  ))}
                </ul>
                <div className="mt-7">
                  <Link
                    href={ROUTES.ouvidoria}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#187b65] px-5 text-sm font-extrabold text-white hover:bg-[#126451]"
                  >
                    <MessageSquareText size={17} /> Enviar manifestação
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="soft-grid py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-extrabold tracking-[0.16em] text-[#187b65]">NOSSO COMPROMISSO</span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#082544] sm:text-4xl">
              Um espaço para falar e ser ouvido
            </h2>
            <p className="mt-4 text-base text-slate-600">
              Segurança, respeito e responsabilidade em todos os contatos.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {commitments.map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-7 shadow-[0_12px_35px_-28px_rgba(8,37,68,.45)]"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-[#eaf2fb] text-[#123c69]">
                  <Icon size={23} />
                </span>
                <h3 className="mt-5 text-lg font-extrabold text-[#082544]">{title}</h3>
                <p className="mt-2 text-base leading-7 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="duvidas" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto max-w-4xl px-5 lg:px-8">
          <div className="text-center">
            <span className="text-sm font-extrabold tracking-[0.16em] text-[#187b65]">DÚVIDAS FREQUENTES</span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#082544] sm:text-4xl">
              Entenda como os canais funcionam
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600">
              Saiba qual canal utilizar e como tratamos sua privacidade, sua mensagem e o retorno.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {faqs.map(({ question, answer }, index) => (
              <details
                key={question}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_30px_-28px_rgba(8,37,68,.45)]"
                open={index === 0}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left text-base font-extrabold text-[#082544] transition hover:bg-slate-50 sm:px-6 [&::-webkit-details-marker]:hidden">
                  {question}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-50 text-[#123c69] transition-transform duration-200 group-open:rotate-45">
                    <Plus size={17} />
                  </span>
                </summary>
                <div className="border-t border-slate-100 px-5 py-5 text-base leading-7 text-slate-600 sm:px-6">
                  {answer}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#123c69] py-16 text-white">
        <div className="mx-auto max-w-7xl px-5 text-center lg:px-8">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Pronto para compartilhar o que importa?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-blue-100">
            Escolha o canal adequado. Sua mensagem será recebida com respeito, sigilo e responsabilidade.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={ROUTES.report}
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-white px-7 text-sm font-extrabold text-[#123c69] shadow-lg hover:bg-blue-50"
            >
              <ShieldAlert size={18} /> Fazer uma denúncia
            </Link>
            <Link
              href={ROUTES.ouvidoria}
              className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl border border-white/30 px-7 text-sm font-extrabold text-white hover:bg-white/10"
            >
              <MessageSquareText size={18} /> Falar com a Ouvidoria
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
