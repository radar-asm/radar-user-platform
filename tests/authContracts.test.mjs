import { afterEach, describe, expect, test } from "bun:test";
import { SignJWT } from "jose";
import {
  AuthErrorResponseSchema,
  LoginRequestSchema,
  LoginSessionResponseSchema,
  LoginUpstreamSuccessSchema,
  SessionClaimsSchema,
  SignupRequestSchema,
  SignupSuccessResponseSchema,
} from "../lib/auth/contracts";
import { verifySessionToken } from "../lib/auth/session";
import { POST as loginPost } from "../app/api/login/route";
import { POST as signupPost } from "../app/api/signup/route";

const secret = "radar-auth-contract-test-secret";
const validClaims = {
  userId: 7,
  tenantId: 9,
  email: "owner@example.com",
  role: "user",
  tenant_type: "company_internal",
  planTier: "free",
  userStatus: "active",
  purpose: "session",
  iat: 1795734000,
  exp: 1795737600,
};

const originalFetch = globalThis.fetch;
const originalSecret = process.env.JWT_SECRET;

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalSecret === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = originalSecret;
  }
});

async function signToken(claims = validClaims, signingSecret = secret) {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(signingSecret));
}

function jsonRequest(url, body) {
  return new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("auth request and response contracts", () => {
  test("accepts valid login and signup request payloads", () => {
    expect(
      LoginRequestSchema.safeParse({
        email: "owner@example.com",
        password: "secure-pass-123",
      }).success,
    ).toBe(true);

    expect(
      SignupRequestSchema.safeParse({
        email: "owner@example.com",
        password: "secure-pass-123",
        tenantType: "company_internal",
        companyName: "Example Corp",
      }).success,
    ).toBe(true);
  });

  test("rejects malformed login and signup request payloads", () => {
    expect(
      LoginRequestSchema.safeParse({
        email: "not-an-email",
        password: "short",
      }).success,
    ).toBe(false);

    expect(
      SignupRequestSchema.safeParse({
        email: "owner@example.com",
        password: "secure-pass-123",
        tenantType: "unknown",
        companyName: "",
      }).success,
    ).toBe(false);
  });

  test("validates the complete login response and user DTO", () => {
    const response = {
      user: {
        email: "owner@example.com",
        role: "user",
        tenant_type: "company_internal",
      },
    };

    expect(LoginSessionResponseSchema.safeParse(response).success).toBe(true);
    expect(
      LoginUpstreamSuccessSchema.safeParse({
        status: "success",
        message: "Login successful.",
        token: "signed.jwt.token",
        tokenType: "Bearer",
        expiresIn: 7200,
        user: response.user,
      }).success,
    ).toBe(true);
    expect(
      LoginSessionResponseSchema.safeParse({
        ...response,
        user: { ...response.user, role: "owner" },
      }).success,
    ).toBe(false);
  });

  test("validates signup success and error response envelopes", () => {
    expect(
      SignupSuccessResponseSchema.safeParse({
        status: "success",
        message: "User registered successfully.",
        data: { tenantId: 9, orgId: null },
      }).success,
    ).toBe(true);

    expect(
      SignupSuccessResponseSchema.safeParse({
        status: "success",
        message: "created",
        data: { tenantId: "9", orgId: -1 },
      }).success,
    ).toBe(false);

    expect(
      AuthErrorResponseSchema.safeParse({
        error: "INVALID_CREDENTIALS",
        message: "Invalid credentials.",
      }).success,
    ).toBe(true);
  });
});

describe("verified JWT session claims", () => {
  test("accepts the backend's signed session claim contract", async () => {
    process.env.JWT_SECRET = secret;
    const token = await signToken();

    const parsed = SessionClaimsSchema.safeParse(validClaims);
    expect(parsed.success).toBe(true);
    const verifiedClaims = await verifySessionToken(token);
    expect(verifiedClaims).toMatchObject({
      ...validClaims,
      iat: expect.any(Number),
      exp: expect.any(Number),
    });
  });

  test("rejects missing claims, invalid enums and non-session token purposes", async () => {
    process.env.JWT_SECRET = secret;

    const missingRole = { ...validClaims };
    delete missingRole.role;

    expect(SessionClaimsSchema.safeParse(missingRole).success).toBe(false);
    expect(
      SessionClaimsSchema.safeParse({
        ...validClaims,
        tenant_type: "unknown",
      }).success,
    ).toBe(false);

    const wrongPurpose = await signToken({
      ...validClaims,
      purpose: "email_verification",
    });
    expect(await verifySessionToken(wrongPurpose)).toBeNull();
  });

  test("rejects an invalid signature, an expired token and a missing secret", async () => {
    process.env.JWT_SECRET = secret;
    const wrongSignature = await signToken(validClaims, "another-secret");
    expect(await verifySessionToken(wrongSignature)).toBeNull();

    const expiredToken = await new SignJWT(validClaims)
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("-1s")
      .sign(new TextEncoder().encode(secret));
    expect(await verifySessionToken(expiredToken)).toBeNull();

    delete process.env.JWT_SECRET;
    const validToken = await signToken();
    expect(await verifySessionToken(validToken)).toBeNull();
  });
});

describe("login route cookie boundary", () => {
  test("does not call the upstream API for an invalid request body", async () => {
    globalThis.fetch = async () => {
      throw new Error("fetch should not be called");
    };

    const response = await loginPost(
      jsonRequest("http://localhost/api/login", {
        email: "invalid",
        password: "short",
      }),
    );

    expect(response.status).toBe(400);
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  test("sets the session cookie only after validating response and signed claims", async () => {
    process.env.JWT_SECRET = secret;
    const token = await signToken();

    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          status: "success",
          message: "Login successful.",
          token,
          tokenType: "Bearer",
          expiresIn: 3600,
          user: {
            email: "owner@example.com",
            role: "user",
            tenant_type: "company_internal",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );

    const response = await loginPost(
      jsonRequest("http://localhost/api/login", {
        email: "owner@example.com",
        password: "secure-pass-123",
      }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("auth_token=");
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
    expect(response.headers.get("set-cookie")).toContain("Max-Age=3600");
    expect(response.headers.get("set-cookie")).toContain(token);
    const responseBody = await response.json();
    expect(responseBody).toMatchObject({
      user: { email: "owner@example.com", role: "user" },
    });
    expect(responseBody).not.toHaveProperty("token");
  });

  test("rejects malformed upstream login responses without a cookie", async () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          status: "success",
          token: "token-without-user-contract",
          user: { email: "owner@example.com" },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );

    const response = await loginPost(
      jsonRequest("http://localhost/api/login", {
        email: "owner@example.com",
        password: "secure-pass-123",
      }),
    );

    expect(response.status).toBe(502);
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  test("rejects invalid signed claims without setting a cookie", async () => {
    process.env.JWT_SECRET = secret;
    const invalidClaimsToken = await signToken({
      ...validClaims,
      purpose: "email_verification",
    });

    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          status: "success",
          token: invalidClaimsToken,
          user: {
            email: "owner@example.com",
            role: "user",
            tenant_type: "company_internal",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );

    const response = await loginPost(
      jsonRequest("http://localhost/api/login", {
        email: "owner@example.com",
        password: "secure-pass-123",
      }),
    );

    expect(response.status).toBe(502);
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});

describe("signup route boundary", () => {
  test("rejects invalid signup bodies before forwarding", async () => {
    globalThis.fetch = async () => {
      throw new Error("fetch should not be called");
    };

    const response = await signupPost(
      jsonRequest("http://localhost/api/signup", {
        email: "owner@example.com",
        password: "secure-pass-123",
        tenantType: "invalid",
        companyName: "",
      }),
    );

    expect(response.status).toBe(400);
  });

  test("returns only a validated upstream signup success response", async () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          status: "success",
          message: "User registered successfully.",
          data: { tenantId: 9, orgId: 12 },
        }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      );

    const response = await signupPost(
      jsonRequest("http://localhost/api/signup", {
        email: "owner@example.com",
        password: "secure-pass-123",
        tenantType: "company_internal",
        companyName: "Example Corp",
      }),
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({
      status: "success",
      data: { tenantId: 9, orgId: 12 },
    });
  });

  test("rejects a malformed upstream signup success response", async () => {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          status: "success",
          message: "created",
          data: { tenantId: "not-a-number", orgId: null },
        }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      );

    const response = await signupPost(
      jsonRequest("http://localhost/api/signup", {
        email: "owner@example.com",
        password: "secure-pass-123",
        tenantType: "company_internal",
        companyName: "Example Corp",
      }),
    );

    expect(response.status).toBe(502);
  });
});
