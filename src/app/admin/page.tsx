import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/auth";
import { readCodes } from "@/lib/codes";
import { readSubmissions } from "@/lib/submissions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Apple Gift Card",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const [submissions, codes] = authenticated
    ? await Promise.all([readSubmissions(), readCodes()])
    : [[], []];

  return (
    <AdminDashboard
      authenticated={authenticated}
      initialSubmissions={submissions}
      initialCodes={codes}
    />
  );
}
