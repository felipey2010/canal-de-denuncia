import NotFoundPage from "@/components/not-found-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Página não encontrada",
  description: "A página solicitada não existe ou não está disponível.",
};

export default function NotFound() {
  return <NotFoundPage />;
}
