import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useAsyncScannerLogic } from "../components/(platform)/dashboard/useScanner";
import { useAuth, AuthProvider } from "../context/AuthContext";
import { useOrganization } from "../context/organizationProvider";
import { useScanner } from "../context/ScannerProvider";
import { useIsMobile } from "../hooks/use-mobile";

const corporateUser = {
  email: "owner@example.com",
  role: "user",
  status: "active",
  tenant_type: "company_internal",
  tenant_id: 9,
  planTier: "free",
};

const initialHosts = {
  scanId: 7,
  targetRoot: "example.com",
  previousAssetsCount: 2,
  hosts: [
    {
      id: 11,
      scanId: 7,
      host: "api.example.com",
      status: "success",
      ip: "203.0.113.10",
    },
  ],
  summary: {
    globalRiskScore: "HIGH",
    totalAssets: 1,
    criticalHosts: 1,
    totalVulnerabilities: 2,
    verifiedServers: 1,
  },
};

describe("authentication context", () => {
  test("derives internal-user flags from the initial session", () => {
    function Probe() {
      const auth = useAuth();
      return createElement(
        "output",
        null,
        JSON.stringify({
          email: auth.user?.email,
          isCompanyInternal: auth.isCompanyInternal,
          isMssp: auth.isMssp,
          isLoading: auth.isLoading,
        }),
      );
    }

    const html = renderToStaticMarkup(
      createElement(
        AuthProvider,
        { initialUser: corporateUser },
        createElement(Probe),
      ),
    );

    expect(html).toContain("&quot;email&quot;:&quot;owner@example.com&quot;");
    expect(html).toContain("&quot;isCompanyInternal&quot;:true");
    expect(html).toContain("&quot;isMssp&quot;:false");
    expect(html).toContain("&quot;isLoading&quot;:false");
  });

  test("derives auditor flags without treating the user as internal", () => {
    const auditor = { ...corporateUser, tenant_type: "mssp_auditor" };

    function Probe() {
      const auth = useAuth();
      return createElement(
        "output",
        null,
        JSON.stringify({
          internal: auth.isCompanyInternal,
          auditor: auth.isMssp,
        }),
      );
    }

    const html = renderToStaticMarkup(
      createElement(
        AuthProvider,
        { initialUser: auditor },
        createElement(Probe),
      ),
    );

    expect(html).toContain("&quot;internal&quot;:false");
    expect(html).toContain("&quot;auditor&quot;:true");
  });

  test("throws when the auth hook is used outside its provider", () => {
    function Probe() {
      useAuth();
      return createElement("span");
    }

    expect(() => renderToStaticMarkup(createElement(Probe))).toThrow(
      "useAuth debe ser usado dentro de un AuthProvider",
    );
  });
});

describe("scanner hook initialization", () => {
  test("keeps workspace history separate from the empty live-scan state", () => {
    let result;

    function Probe() {
      result = useAsyncScannerLogic(initialHosts);
      return createElement("span", null, "scanner");
    }

    renderToStaticMarkup(createElement(Probe));

    expect(result.hosts).toHaveLength(1);
    expect(result.hosts[0].host).toBe("api.example.com");
    expect(result.summary.totalAssets).toBe(1);
    expect(result.liveHosts).toEqual([]);
    expect(result.liveSummary).toBeNull();
    expect(result.activeScan).toBeNull();
    expect(result.loading).toBe(false);
  });

  test("fails immediately when initial host data violates its contract", () => {
    const invalidHosts = {
      ...initialHosts,
      hosts: [{ id: "invalid", scanId: 7, host: "broken.example.com" }],
    };

    function Probe() {
      useAsyncScannerLogic(invalidHosts);
      return createElement("span");
    }

    expect(() => renderToStaticMarkup(createElement(Probe))).toThrow();
  });

  test("throws when useScanner is called outside ScannerProvider", () => {
    function Probe() {
      useScanner();
      return createElement("span");
    }

    expect(() => renderToStaticMarkup(createElement(Probe))).toThrow(
      "useScanner debe usarse dentro de un ScannerProvider",
    );
  });
});

describe("organization context and responsive hook", () => {
  test("throws when useOrganization is called outside OrganizationProvider", () => {
    function Probe() {
      useOrganization();
      return createElement("span");
    }

    expect(() => renderToStaticMarkup(createElement(Probe))).toThrow(
      "useOrganization debe usarse dentro de un OrganizationProvider",
    );
  });

  test("uses the non-mobile server snapshot during SSR", () => {
    let isMobile;

    function Probe() {
      isMobile = useIsMobile();
      return createElement("output", null, String(isMobile));
    }

    const html = renderToStaticMarkup(createElement(Probe));

    expect(isMobile).toBe(false);
    expect(html).toContain(">false</output>");
  });
});
