import {
  complaint_category as ComplaintCategory,
  reporter_relationship as ReporterRelationship,
} from "@/generated/prisma/enums";

export const PROTOCOL_REGEX = /^VS-\d{4}-\d{6}$/;

export const COMPLAINT_CATEGORY_OPTIONS = [
  { value: ComplaintCategory.moral_harassment, label: "Assédio moral" },
  { value: ComplaintCategory.sexual_harassment, label: "Assédio sexual" },
  { value: ComplaintCategory.fraud_or_corruption, label: "Fraude ou corrupção" },
  { value: ComplaintCategory.discrimination, label: "Discriminação" },
  { value: ComplaintCategory.conflict_of_interest, label: "Conflito de interesses" },
  { value: ComplaintCategory.policy_violation, label: "Violação de política interna" },
  { value: ComplaintCategory.other, label: "Outro" },
] as const;

export const COMPLAINT_CATEGORY_BY_LABEL: Record<string, ComplaintCategory> = Object.fromEntries(
  COMPLAINT_CATEGORY_OPTIONS.map((item) => [item.label, item.value]),
);

export const COMPLAINT_CATEGORY_LABELS: Record<ComplaintCategory, string> = {
  moral_harassment: "Assédio moral",
  sexual_harassment: "Assédio sexual",
  fraud_or_corruption: "Fraude ou corrupção",
  discrimination: "Discriminação",
  conflict_of_interest: "Conflito de interesses",
  policy_violation: "Violação de política interna",
  other: "Outros",
};

export const REPORTER_RELATIONSHIP_OPTIONS = [
  { value: ReporterRelationship.employee, label: "Colaborador(a)" },
  { value: ReporterRelationship.former_employee, label: "Ex-colaborador(a)" },
  { value: ReporterRelationship.supplier, label: "Fornecedor(a)" },
  { value: ReporterRelationship.customer, label: "Cliente" },
  { value: ReporterRelationship.third_party, label: "Terceiro(a)" },
  { value: ReporterRelationship.not_informed, label: "Prefiro não informar" },
] as const;

export const REPORTER_RELATIONSHIP_BY_LABEL: Record<string, ReporterRelationship> = Object.fromEntries(
  REPORTER_RELATIONSHIP_OPTIONS.map((item) => [item.label, item.value]),
);

export const REPORTER_RELATIONSHIP_LABELS: Record<ReporterRelationship, string> = {
  employee: "Colaborador(a)",
  former_employee: "Ex-colaborador(a)",
  supplier: "Fornecedor(a)",
  customer: "Cliente",
  third_party: "Terceiro(a)",
  not_informed: "Prefiro não informar",
};

export const COMPLAINT_STATUS_LABELS: Record<string, string> = {
  received: "Recebida",
  triage: "Em triagem",
  in_analysis: "Em análise",
  waiting_info: "Aguardando informações",
  investigating: "Em investigação",
  concluded: "Concluída",
  archived: "Arquivada",
};

export const COMPLAINT_STATUS_COLORS: Record<string, string> = {
  received: "bg-blue-100 text-blue-800",
  triage: "bg-cyan-100 text-cyan-800",
  in_analysis: "bg-amber-100 text-amber-800",
  waiting_info: "bg-violet-100 text-violet-800",
  investigating: "bg-orange-100 text-orange-800",
  concluded: "bg-emerald-100 text-emerald-800",
  archived: "bg-slate-100 text-slate-700",
};

export const COMPLAINT_PRIORITY_LABELS: Record<string, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  critical: "Crítica",
};

export const COMPLAINT_STATUS_OPTIONS = Object.entries(COMPLAINT_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const COMPLAINT_PRIORITY_OPTIONS = Object.entries(COMPLAINT_PRIORITY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const COMPLAINT_STEPS = ["Relato", "Revisão", "Comprovante"] as const;
