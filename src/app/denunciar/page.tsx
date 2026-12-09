import type { Metadata } from "next";
import { ComplaintForm } from "../../components/complaint-form";

export const metadata: Metadata = { title: "Registrar denúncia" };

export default function ComplaintPage() {
  return <ComplaintForm />;
}
