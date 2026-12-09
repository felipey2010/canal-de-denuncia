import { PublicShell } from "@/components/public-shell";
import {
  BadgeCheck,
  CircleCheck,
  ClipboardCheck,
  EyeOff,
  FileText,
  KeyRound,
  LockKeyhole,
  MessageSquareText,
  Plus,
  Search,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: EyeOff,
    title: "100% anônimo",
    text: "Você escolhe se deseja se identificar. Nenhum dado pessoal é obrigatório.",
  },
  {
    icon: LockKeyhole,
    title: "Dados protegidos",
    text: "As informações são tratadas com sigilo e acesso restrito à equipe autorizada.",
  },
  {
    icon: ClipboardCheck,
    title: "Análise imparcial",
    text: "Cada relato é avaliado de forma responsável, respeitosa e independente.",
  },
];

export default function Home() {
  return (
    <PublicShell>
      <section className="hero-grid relative overflow-hidden bg-[#082544] text-white">
        <div className="absolute -right-40 -top-56 size-155 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-52 left-1/3 size-115 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-[1.1fr_.9fr] lg:px-8 lg:py-28">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tracking-wide text-blue-100">
              <ShieldCheck size={15} /> AMBIENTE SEGURO E CONFIDENCIAL
            </div>
            <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              Sua voz importa.
              <br />
              <span className="text-[#7ddbbf]">Fale com segurança.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Este é um espaço independente para relatar condutas inadequadas, violações éticas ou situações que
              contrariem nossos valores. Você pode fazer tudo de forma anônima.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/denunciar"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-[#082544] shadow-lg transition hover:bg-blue-50"
              >
                <MessageSquareText size={19} /> Registrar uma denúncia
              </Link>
              <Link
                href="/acompanhar"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 text-sm font-bold text-white transition hover:bg-white/10"
              >
                <Search size={19} /> Acompanhar denúncia
              </Link>
            </div>
            <p className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-400">
              <LockKeyhole size={14} /> Nenhum dado de identificação é exigido.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:justify-self-end">
            <div className="glass-card-backdrop pointer-events-none absolute -inset-4 rounded-[28px] border border-white/15 bg-white/10 shadow-[0_0_15px_-20px_rgba(0,0,0)] backdrop-blur-md" />
            <div className="relative rounded-3xl bg-white p-7 text-[#14213d] shadow-2xl sm:p-9">
              <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                <span className="grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <BadgeCheck size={25} />
                </span>
                <div>
                  <p className="mb-0 text-xs font-bold tracking-widest text-slate-400">SEU RELATO</p>
                  <h2 className="mt-1 text-lg font-extrabold text-[#082544]">Protegido do início ao fim</h2>
                </div>
              </div>
              <ul className="mt-6 space-y-5">
                {[
                  "Relate com suas próprias palavras",
                  "Anexe evidências, se desejar",
                  "Receba protocolo e senha exclusivos",
                  "Acompanhe sem revelar sua identidade",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm font-semibold text-slate-600">
                    <CircleCheck className="mt-0.5 shrink-0 text-emerald-600" size={18} />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-7 rounded-xl bg-blue-50 px-4 py-3 text-xs leading-5 text-[#123c69]">
                <strong>Importante:</strong> guarde o protocolo após o envio. Ele é a única forma de acompanhar o caso.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-extrabold tracking-[0.16em] text-[#187b65]">SEUS DIREITOS</span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#082544] sm:text-4xl">
              Um canal feito para proteger você
            </h2>
            <p className="mt-4 text-slate-600">Confidencialidade, respeito e transparência em todas as etapas.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-7 shadow-[0_12px_35px_-28px_rgba(8,37,68,.45)]"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-[#eaf2fb] text-[#123c69]">
                  <Icon size={23} />
                </span>
                <h3 className="mt-5 text-lg font-extrabold text-[#082544]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="soft-grid py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-[.8fr_1.2fr]">
            <div>
              <span className="text-xs font-extrabold tracking-[0.16em] text-[#187b65]">PASSO A PASSO</span>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#082544]">
                Simples, seguro e transparente
              </h2>
              <p className="mt-4 leading-7 text-slate-600">
                Você leva poucos minutos para registrar. A equipe responsável analisa o caso e mantém o andamento
                disponível pelo protocolo.
              </p>
              <Link
                href="/denunciar"
                className="mt-7 inline-flex rounded-full bg-[#123c69] px-6 py-3 text-sm font-bold text-white hover:bg-[#082544]"
              >
                Começar agora
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: FileText,
                  label: "01",
                  title: "Conte o ocorrido",
                  text: "Descreva os fatos e envie evidências.",
                },
                {
                  icon: KeyRound,
                  label: "02",
                  title: "Guarde o protocolo",
                  text: "Receba uma chave única e confidencial.",
                },
                { icon: Search, label: "03", title: "Acompanhe", text: "Consulte atualizações quando desejar." },
              ].map(({ icon: Icon, label, title, text }) => (
                <article key={label} className="relative rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <span className="absolute right-5 top-4 font-mono text-3xl font-black text-slate-100">{label}</span>
                  <Icon size={24} className="text-[#187b65]" />
                  <h3 className="mt-6 font-extrabold text-[#082544]">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="duvidas" className="bg-white py-20 scroll-mt-20">
        <div className="mx-auto max-w-4xl px-5 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-extrabold tracking-[0.16em] text-[#187b65]">DÚVIDAS FREQUENTES</span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#082544] sm:text-4xl">
              Perguntas sobre anonimato e segurança
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-600">
              Entenda como seus dados, seu relato e o acompanhamento são tratados.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {[
              {
                question: "Minha denúncia é realmente anônima?",
                answer:
                  "Sim. O formulário não exige nome, CPF, matrícula ou e-mail. O protocolo é gerado de forma aleatória e não possui vínculo direto com a sua identidade.",
              },
              {
                question: "Se eu informar meu contato, deixo de ser anônimo?",
                answer:
                  "Ao informar e-mail ou telefone, você poderá ser identificado pela equipe autorizada, que usará o contato apenas para esclarecer pontos do relato. Deixe o campo em branco para permanecer totalmente anônimo.",
              },
              {
                question: "O que acontece se eu perder o protocolo ou a senha?",
                answer:
                  "Por segurança, não é possível recuperá-los. Recomendamos baixar ou imprimir o comprovante ao final do registro e guardá-lo em um local seguro.",
              },
              {
                question: "Posso anexar fotos e documentos?",
                answer:
                  "Sim. Você pode enviar documentos, imagens, áudios ou vídeos que ajudem na análise. Antes do envio, verifique se os arquivos contêm metadados que possam revelar sua identidade.",
              },
              {
                question: "Quanto tempo leva para a denúncia ser analisada?",
                answer:
                  "A confirmação de recebimento é imediata. O prazo das etapas seguintes depende da complexidade do caso, e todas as atualizações ficam disponíveis na consulta por protocolo.",
              },
              {
                question: "Existe risco de retaliação?",
                answer:
                  "Denúncias feitas de boa-fé devem ser protegidas pela política de não retaliação da organização. Qualquer tentativa de represália deve ser registrada como uma nova ocorrência.",
              },
            ].map(({ question, answer }, index) => (
              <details
                key={question}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_30px_-28px_rgba(8,37,68,.45)]"
                open={index === 0}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 text-left text-sm font-extrabold text-[#082544] transition hover:bg-slate-50 sm:px-6 sm:text-base [&::-webkit-details-marker]:hidden">
                  {question}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-50 text-[#123c69] transition-transform duration-200 group-open:rotate-45">
                    <Plus size={17} />
                  </span>
                </summary>
                <div className="border-t border-slate-100 px-5 py-5 text-sm leading-7 text-slate-600 sm:px-6 sm:text-base">
                  {answer}
                </div>
              </details>
            ))}
          </div>

          <p className="mt-8 text-center text-sm text-slate-500">
            Ainda tem dúvidas? Você pode iniciar o registro e revisar todas as informações antes de enviar.
          </p>
        </div>
      </section>

      <section className="bg-[#123c69] py-16 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-7 px-5 text-center lg:flex-row lg:px-8 lg:text-left">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">Viu algo que não parece certo?</h2>
            <p className="mt-2 text-blue-100">Relatar é uma forma de cuidar das pessoas e da organização.</p>
          </div>
          <Link
            href="/denunciar"
            className="rounded-xl bg-white px-7 py-4 text-sm font-extrabold text-[#123c69] shadow-lg hover:bg-blue-50"
          >
            Fazer uma denúncia agora
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
