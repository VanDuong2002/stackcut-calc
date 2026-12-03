import { describe, it, expect, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { GET as getSettings, PUT as putSettings } from "../src/app/api/admin/settings/route";
import { GET as goPartner } from "../src/app/go/[partner]/route";

const originalEnv = process.env.NODE_ENV;

afterEach(() => {
  (process.env as Record<string, string | undefined>).NODE_ENV = originalEnv;
});

describe("admin API security and outbound affiliate redirect", () => {
  it("returns 404 for /api/admin/settings in production mode", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    const res = await getSettings();
    expect(res.status).toBe(404);
  });

  it("rejects malicious GA4 IDs and javascript: affiliate URLs in dev mode", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "development";

    const badGaReq = new NextRequest("http://localhost:3000/api/admin/settings", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ config: { gaMeasurementId: "G-123'); alert(1);//" } }),
    });
    expect((await putSettings(badGaReq)).status).toBe(400);

    const badUrlReq = new NextRequest("http://localhost:3000/api/admin/settings", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ affiliates: { systeme: { url: "javascript:alert(1)" } } }),
    });
    expect((await putSettings(badUrlReq)).status).toBe(400);
  });

  it("redirects /go/systeme with 302 and no-store, and returns 404 for unknown partners", async () => {
    const okRes = await goPartner(new Request("http://localhost:3000/go/systeme"), {
      params: Promise.resolve({ partner: "systeme" }),
    });
    expect(okRes.status).toBe(302);
    expect(okRes.headers.get("location")).toContain("systeme.io");
    expect(okRes.headers.get("cache-control")).toContain("no-store");

    const notFoundRes = await goPartner(new Request("http://localhost:3000/go/unknown"), {
      params: Promise.resolve({ partner: "unknown" }),
    });
    expect(notFoundRes.status).toBe(404);
  });
});
