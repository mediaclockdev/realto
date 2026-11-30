import { notFound } from "next/navigation";
import AdminPanelCategories from "@/components/adminpanel/AdminPanelCategories";
import { categoryGroups } from "@/components/adminpanel/categoryGroups";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!categoryGroups.some((g) => g.slug === slug)) notFound();
  return <AdminPanelCategories group={slug} />;
}
