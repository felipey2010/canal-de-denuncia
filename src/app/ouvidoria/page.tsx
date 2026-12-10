import type { Metadata } from "next";
import { OuvidoriaForm } from "./ouvidoria-form";

export const metadata: Metadata = { title: "Ouvidoria" };

export default function OuvidoriaPage() {
  return <OuvidoriaForm />;
}
