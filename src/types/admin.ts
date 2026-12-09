import type { LucideIcon } from "lucide-react";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  mustChangePassword?: boolean;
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
};

export type DashboardSection = "Visão geral" | "Denúncias" | "Administradores" | "Auditoria";

export type NavItem = {
  id: DashboardSection;
  href: string;
  icon: LucideIcon;
};
