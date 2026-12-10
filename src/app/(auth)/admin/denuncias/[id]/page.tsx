import { ComplaintDetailView } from "@/components/dashboard/complaint-detail";

export default async function AdminComplaintDetailPage(props: PageProps<"/admin/denuncias/[id]">) {
  const { id } = await props.params;
  return <ComplaintDetailView id={id} />;
}
