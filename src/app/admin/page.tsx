import { notFound } from "next/navigation";
import {
  isAdminEnabled,
  readAffiliates,
  readSiteConfig,
} from "@/lib/affiliates";
import { AdminConsole } from "@/components/AdminConsole";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  if (!isAdminEnabled()) {
    notFound();
  }

  const config = readSiteConfig();
  const affiliates = readAffiliates();

  return <AdminConsole initialConfig={config} initialAffiliates={affiliates} />;
}
