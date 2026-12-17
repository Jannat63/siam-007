import { notFound } from "next/navigation";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { resources } from "@/components/admin/resources";

export default async function ResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  if (!(resource in resources)) notFound();
  return <ResourceManager resource={resource} />;
}
