import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Admin | Siam Samin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-paper-2">{children}</div>;
}
