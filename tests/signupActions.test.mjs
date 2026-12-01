import { afterEach, describe, expect, test } from "bun:test";
import { provisionSignup } from "../components/(marketing)/singup/signup-actions";

const originalFetch = globalThis.fetch;

const signupValues = {
  email: "owner@example.com",
  password: "secure-pass-123",
  tenantType: "company_internal",
  companyName: "Example Corp",
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("signup client workflow", () => {
  test("creates the workspace before requesting an authenticated session", async () => {
    const requests = [];
    globalThis.fetch = async (url, options) => {
      requests.push({ url, options });
      return url === "/api/signup"
        ? jsonResponse({
            status: "success",
            message: "Created",
            data: { tenantId: 9, orgId: 12 },
          })
        : jsonResponse({
            user: {
              email: signupValues.email,
              role: "user",
              tenant_type: signupValues.tenantType,
            },
          });
    };

    await expect(provisionSignup(signupValues)).resolves.toEqual({
      kind: "success",
    });
    expect(requests.map(({ url }) => url)).toEqual([
      "/api/signup",
      "/api/login",
    ]);
    expect(JSON.parse(requests[0].options.body)).toEqual(signupValues);
  });

  test("returns signup errors without attempting login", async () => {
    const requests = [];
    globalThis.fetch = async (url, options) => {
      requests.push({ url, options });
      return jsonResponse(
        { error: "EMAIL_TAKEN", message: "This account already exists." },
        409,
      );
    };

    await expect(provisionSignup(signupValues)).resolves.toEqual({
      kind: "error",
      message: "EMAIL_TAKEN",
    });
    expect(requests.map(({ url }) => url)).toEqual(["/api/signup"]);
  });

  test("reports login failures after a successful signup", async () => {
    globalThis.fetch = async (url) =>
      url === "/api/signup"
        ? jsonResponse({
            status: "success",
            message: "Created",
            data: { tenantId: 9, orgId: 12 },
          })
        : jsonResponse({ message: "Invalid credentials." }, 401);

    await expect(provisionSignup(signupValues)).resolves.toEqual({
      kind: "error",
      message: "Invalid credentials.",
    });
  });
});
