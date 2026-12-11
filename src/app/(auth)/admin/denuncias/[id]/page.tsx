import { ComplaintDetailView } from "@/components/dashboard/complaint-detail";

export const instant = false;

export default async function AdminComplaintDetailPage(props: PageProps<"/admin/denuncias/[id]">) {
  const { id } = await props.params;
  return <ComplaintDetailView id={id} />;
}
