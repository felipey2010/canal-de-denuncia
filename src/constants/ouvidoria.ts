export const OUVIDORIA_TYPE_LABELS: Record<string, string> = {
  compliment: "Elogio",
  complaint: "Reclamação",
  suggestion: "Sugestão",
  request: "Solicitação",
};

export const OUVIDORIA_STATUS_LABELS: Record<string, string> = {
  received: "Recebida",
  in_analysis: "Em análise",
  answered: "Respondida",
  archived: "Arquivada",
};

export const OUVIDORIA_STATUS_OPTIONS = Object.entries(OUVIDORIA_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));
