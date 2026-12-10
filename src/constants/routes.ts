export const ROUTES = {
  home: "/",
  report: "/denunciar",
  track: "/acompanhar",
  ouvidoria: "/ouvidoria",
  admin: "/admin",
  adminComplaints: "/admin/denuncias",
  adminOuvidoria: "/admin/ouvidoria",
  adminComplaintDetail: (id: string) => `/admin/denuncias/${id}`,
  adminUsers: "/admin/administradores",
  adminAudit: "/admin/auditoria",
  adminLogin: "/admin/login",
  adminChangePassword: "/admin/alterar-senha",
} as const;

export const API_ROUTES = {
  complaints: "/api/denuncias",
  complaintReceipt: "/api/denuncias/comprovante",
  trackComplaint: "/api/acompanhar",
  ouvidoria: "/api/ouvidoria",
  auth: {
    login: "/api/auth/login",
    logout: "/api/auth/logout",
    me: "/api/auth/me",
    changePassword: "/api/auth/trocar-senha",
  },
  admin: {
    dashboard: "/api/admin/dashboard",
    complaintDetail: (id: string) => `/api/admin/denuncias/${id}`,
    complaintMessages: (id: string) => `/api/admin/denuncias/${id}/mensagens`,
    closeComplaint: (id: string) => `/api/admin/denuncias/${id}/encerrar`,
    ouvidoria: "/api/admin/ouvidoria",
    ouvidoriaDetail: (id: string) => `/api/admin/ouvidoria/${id}`,
    admins: "/api/admin/administradores",
    adminDetail: (id: string) => `/api/admin/administradores/${id}`,
    resetAdminPassword: (id: string) => `/api/admin/administradores/${id}/redefinir-senha`,
    audit: "/api/admin/auditoria",
  },
} as const;
