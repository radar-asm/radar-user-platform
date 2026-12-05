import { describe, expect, test } from "bun:test";
import {
  getCloudProvider,
  getHttpIntel,
  getStatusText,
  getWebTechBadges,
} from "../helpers/badgeInfo";
import { AuthformSchema, formSchema } from "../lib/utils";

const baseHost = {
  id: 11,
  scanId: 7,
  host: "portal.example.com",
  status: "success",
  ip: "203.0.113.10",
  webserver: "nginx",
  http_intel: {
    protocol: 2,
    status: 200,
    security: { hsts: true, csp: true, xfo: true, nosniff: true },
    server: "nginx",
    poweredBy: "Express",
    cookies: null,
    attempts: [],
  },
};

describe("authentication business rules", () => {
  test("accepts corporate email addresses with valid passwords", () => {
    expect(
      formSchema.safeParse({
        email: "analyst@example.com",
        password: "secure-pass-123",
      }).success,
    ).toBe(true);
  });

  test("rejects public email providers case-insensitively", () => {
    for (const email of [
      "person@gmail.com",
      "PERSON@GMAIL.COM",
      "user@yahoo.com",
    ]) {
      expect(
        formSchema.safeParse({ email, password: "secure-pass-123" }).success,
      ).toBe(false);
    }
  });

  test("requires a company name for internal organizations and enforces its limit", () => {
    const internalWithoutName = AuthformSchema.safeParse({
      email: "owner@example.com",
      password: "secure-pass-123",
      tenantType: "company_internal",
      companyName: "",
    });

    expect(internalWithoutName.success).toBe(false);
    if (!internalWithoutName.success) {
      expect(
        internalWithoutName.error.issues.some((issue) =>
          issue.path.includes("companyName"),
        ),
      ).toBe(true);
    }

    const companyNameTooLong = AuthformSchema.safeParse({
      email: "owner@example.com",
      password: "secure-pass-123",
      tenantType: "company_internal",
      companyName: "x".repeat(33),
    });

    expect(companyNameTooLong.success).toBe(false);
  });

  test("enforces the password length boundaries and tenant type", () => {
    const validBase = {
      email: "user@example.com",
      tenantType: "company_internal",
      companyName: "Example",
    };

    expect(
      AuthformSchema.safeParse({ ...validBase, password: "1234567" }).success,
    ).toBe(false);
    expect(
      AuthformSchema.safeParse({ ...validBase, password: "12345678" }).success,
    ).toBe(true);
    expect(
      AuthformSchema.safeParse({ ...validBase, password: "x".repeat(33) })
        .success,
    ).toBe(false);
    expect(
      AuthformSchema.safeParse({
        ...validBase,
        password: "secure-pass-123",
        tenantType: "unknown",
      }).success,
    ).toBe(false);
  });
});

describe("host intelligence presentation rules", () => {
  test("uses the first HTTP intelligence entry when the backend sends an array", () => {
    const host = {
      ...baseHost,
      http_intel: [
        baseHost.http_intel,
        { ...baseHost.http_intel, server: "Apache" },
      ],
    };

    expect(getHttpIntel(host).server).toBe("nginx");
  });

  test("returns the expected label for missing and unknown HTTP status codes", () => {
    expect(getStatusText(0)).toEqual({
      label: "No Response",
      info: "No HTTP response detected.",
    });
    expect(getStatusText(undefined).label).toBe("No Response");
    expect(getStatusText(200).label).toBe("OK");
    expect(getStatusText(418)).toEqual({
      label: "Unknown",
      info: "Status code 418",
    });
  });

  test("detects known infrastructure providers from collected server metadata", () => {
    const host = {
      ...baseHost,
      http_intel: {
        ...baseHost.http_intel,
        server: "cloudflare",
        poweredBy: "AWS",
      },
    };

    expect(getCloudProvider(host)).toBe("Cloudflare");
    expect(
      getCloudProvider({ ...baseHost, webserver: null, http_intel: [] }),
    ).toBeNull();
  });

  test("deduplicates web technology badges while preserving their source order", () => {
    const host = {
      ...baseHost,
      webserver: "nginx",
      http_intel: {
        ...baseHost.http_intel,
        server: "nginx",
        poweredBy: "Express",
      },
    };

    expect(getWebTechBadges(host)).toEqual(["nginx", "Express"]);
  });
});
