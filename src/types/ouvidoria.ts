export type CreateOuvidoriaResponse = {
  message: string;
  data: {
    protocol: string;
    createdAt: string;
  };
};

export type OuvidoriaManifestation = {
  id: string;
  protocol: string;
  type: string;
  isAnonymous: boolean;
  name: string | null;
  email: string | null;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  assignedAdminId: string | null;
  assignedAdmin: { id: string; name: string; email: string } | null;
  response: string | null;
  internalNotes: string | null;
  respondedAt: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type OuvidoriaAssignableAdmin = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type OuvidoriaListResponse = {
  data: OuvidoriaManifestation[];
  assignableAdmins: OuvidoriaAssignableAdmin[];
  pagination: PaginationMeta;
  totals: { total: number; received: number; inAnalysis: number; answered: number };
};

export type OuvidoriaDraft = {
  status: string;
  assignedAdminId: string;
  response: string;
  internalNotes: string;
};

export type UpdateOuvidoriaPayload = {
  id: string;
  status?: string;
  assignedAdminId?: string | null;
  response?: string;
  internalNotes?: string;
};
import type { PaginationMeta } from "./pagination";
