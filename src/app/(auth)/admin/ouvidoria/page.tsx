import { OuvidoriaManagement } from "@/components/dashboard/ouvidoria/ouvidoria-management";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Ouvidoria administrativa" };

export default function AdminOuvidoriaPage() {
  return <OuvidoriaManagement />;
}
