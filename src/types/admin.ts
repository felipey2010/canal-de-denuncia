import type { LucideIcon } from "lucide-react";
import type { PaginationMeta } from "./pagination";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  mustChangePassword: boolean;
};

export type AdminAccount = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

export type AuditLog = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: unknown;
  createdAt: string;
  ipRecorded: boolean;
  userAgent: string | null;
  actor: {
    name: string;
    email: string;
    role: string;
  } | null;
};

export type DashboardComplaint = {
  id: string;
  protocol: string;
  category: string;
  createdAt: string;
  priority: string;
  status: string;
};

export type DashboardOuvidoriaItem = {
  id: string;
  protocol: string;
  type: string;
  typeLabel: string;
  subject: string;
  status: string;
  createdAt: string;
};

export type DashboardOuvidoriaData = {
  stats: {
    total: number;
    received: number;
    inAnalysis: number;
    answered: number;
    thisMonth: number;
    responsePercentage: number;
  };
  types: Array<{ type: string; label: string; count: number; percentage: number }>;
  manifestations: DashboardOuvidoriaItem[];
};

export type ComplaintsResponse = {
  data: DashboardComplaint[];
  pagination: PaginationMeta;
};

export type DashboardData = {
  stats: {
    total: number;
    awaitingTriage: number;
    investigating: number;
    concluded: number;
    thisMonth: number;
    highPriority: number;
    investigationPercentage: number;
    resolutionPercentage: number;
  };
  monthlyVolume: Array<{ key: string; label: string; count: number }>;
  categories: Array<{ category: string; label: string; count: number; percentage: number }>;
  complaints: DashboardComplaint[];
  ouvidoria: DashboardOuvidoriaData;
};

export type DashboardSection = "Visão geral" | "Denúncias" | "Ouvidoria" | "Administradores" | "Auditoria";

export type NavItem = {
  id: DashboardSection;
  href: string;
  icon: LucideIcon;
};

export type ComplaintAttachmentItem = {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
};

export type ComplaintStatusHistoryItem = {
  id: string;
  previousStatus: string | null;
  newStatus: string;
  note: string | null;
  visibleToReporter: boolean;
  createdAt: string;
  changedBy: { id: string; name: string; email: string } | null;
};

export type ComplaintMessageItem = {
  id: string;
  content: string;
  visibleToReporter: boolean;
  createdAt: string;
  author: { id: string; name: string; email: string } | null;
};

export type AssignableAdmin = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export type ComplaintDetail = {
  id: string;
  protocol: string;
  isAnonymous: boolean;
  contact: string | null;
  category: string;
  categoryLabel: string;
  relationship: string;
  relationshipLabel: string;
  occurrenceDate: string | null;
  location: string | null;
  involvedPeople: string | null;
  description: string;
  witnesses: string | null;
  status: string;
  priority: string;
  assignedAdminId: string | null;
  assignedAdmin: { id: string; name: string; email: string } | null;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  attachments: ComplaintAttachmentItem[];
  history: ComplaintStatusHistoryItem[];
  messages: ComplaintMessageItem[];
  assignableAdmins: AssignableAdmin[];
};
