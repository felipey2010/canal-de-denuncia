export const ADMIN_ROLE_LABELS: Record<string, string> = {
  super_admin: "Superadministrador",
  admin: "Administrador",
  analyst: "Analista",
  auditor: "Auditor",
};

export const ADMIN_STATUS_LABELS: Record<string, string> = {
  invited: "Convidado",
  active: "Ativo",
  inactive: "Inativo",
  blocked: "Bloqueado",
};

export const AUDIT_ACTION_LABELS: Record<string, string> = {
  AUTH_LOGIN_SUCCEEDED: "Login realizado",
  AUTH_LOGIN_FAILED: "Tentativa de login recusada",
  AUTH_LOGOUT: "Sessão encerrada",
  AUTH_SESSION_REFRESHED: "Sessão renovada",
  AUTH_PASSWORD_CHANGED: "Senha alterada",
  ADMIN_ACCOUNT_CREATED: "Acesso administrativo criado",
  ADMIN_CREDENTIALS_EMAIL_SENT: "Credenciais enviadas por e-mail",
  ADMIN_CREDENTIALS_EMAIL_FAILED: "Falha ao enviar credenciais",
  ADMIN_PASSWORD_RESET: "Senha administrativa redefinida",
  ADMIN_PASSWORD_RESET_EMAIL_SENT: "Nova senha enviada por e-mail",
  ADMIN_PASSWORD_RESET_EMAIL_FAILED: "Falha ao enviar a nova senha",
  ADMIN_ACCOUNT_UPDATED: "Acesso administrativo atualizado",
  COMPLAINT_UPDATED: "Denúncia atualizada",
  COMPLAINT_CLOSED: "Denúncia encerrada definitivamente",
  COMPLAINT_MESSAGE_ADDED: "Mensagem registrada na denúncia",
  COMPLAINT_ATTACHMENT_DOWNLOADED: "Anexo da denúncia baixado",
  COMPLAINT_ATTACHMENT_VIEWED: "Anexo da denúncia visualizado",
  COMPLAINT_NOTIFICATIONS_CREATED: "Notificações da denúncia criadas",
  COMPLAINT_NOTIFICATION_EMAIL_SENT: "Notificação da denúncia enviada por e-mail",
  COMPLAINT_NOTIFICATION_EMAIL_RETRY_SCHEDULED: "Nova tentativa de e-mail da denúncia agendada",
  COMPLAINT_NOTIFICATION_EMAIL_FAILED: "Falha definitiva no e-mail da denúncia",
  OUVIDORIA_STATUS_CHANGED: "Status da Ouvidoria atualizado",
  OUVIDORIA_UPDATED: "Atendimento da Ouvidoria atualizado",
  OUVIDORIA_RESPONSE_EMAIL_SENT: "Resposta da Ouvidoria enviada por e-mail",
  OUVIDORIA_RESPONSE_EMAIL_FAILED: "Falha ao enviar resposta da Ouvidoria",
};

export const AUDIT_ENTITY_LABELS: Record<string, string> = {
  admin_user: "Administrador",
  admin_session: "Sessão administrativa",
  complaint: "Denúncia",
  complaint_attachment: "Anexo da denúncia",
  ouvidoria_manifestation: "Manifestação da Ouvidoria",
  admin_notification: "Notificação administrativa",
};

export const AUTH_LIMITS = {
  maxLoginAttempts: 5,
  lockMinutes: 15,
  defaultBcryptRounds: 12,
} as const;

export const QUERY_KEYS = {
  dashboard: ["dashboard-administrativo"] as const,
  notifications: ["notificacoes-administrativas"] as const,
  complaints: ["denuncias-administrativas"] as const,
  complaintDetail: (id: string) => ["denuncia", id] as const,
  admins: ["administradores"] as const,
  audit: ["auditoria"] as const,
  ouvidoria: ["ouvidoria-administrativa"] as const,
} as const;
