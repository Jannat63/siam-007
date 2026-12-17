import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { serverAdmin } from "@/lib/admin-server";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const me = await serverAdmin<{ email: string }>("/me/");
  if (!me) redirect("/admin/login/");

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <AdminNav email={me.email} />
      <main className="min-w-0 flex-1 px-5 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
