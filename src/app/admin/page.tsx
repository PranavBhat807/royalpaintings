import type { Metadata } from "next";
import AdminProductsPanel from "@/components/AdminProductsPanel";

export const metadata: Metadata = {
  title: "Admin Catalog — Artz",
  description: "Manage paintings in the Artz catalog.",
};

export default function AdminPage() {
  return (
    <main className="page-admin">
      <AdminProductsPanel />
    </main>
  );
}
