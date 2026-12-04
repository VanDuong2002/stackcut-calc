import { notFound } from "next/navigation";
import {
  isAdminEnabled,
  readAffiliates,
  readSiteConfig,
} from "@/lib/affiliates";
import { readAutopilotStatus } from "@/lib/published-videos";
import { AdminConsole } from "@/components/AdminConsole";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  if (!isAdminEnabled()) {
    notFound();
  }

  const config = readSiteConfig();
  const affiliates = readAffiliates();
  const autopilot = readAutopilotStatus();

  return (
    <AdminConsole
      initialConfig={config}
      initialAffiliates={affiliates}
      autopilot={autopilot}
    />
  );
}
