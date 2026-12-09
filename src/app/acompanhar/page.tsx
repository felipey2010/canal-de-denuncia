import type { Metadata } from "next";
import { TrackingForm } from "../../components/tracking-form";

export const metadata: Metadata = { title: "Acompanhar denúncia" };

export default function TrackingPage() {
  return <TrackingForm />;
}
