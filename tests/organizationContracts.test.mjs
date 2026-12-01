import { describe, expect, test } from "bun:test";
import {
  GrantedRoleSchema,
  InvitationAcceptQuerySchema,
  InvitationAcceptResponseSchema,
  InvitationDTOSchema,
  InvitationsResponseSchema,
  InviteMemberRequestSchema,
  InviteMemberResponseSchema,
  InvitableRoleSchema,
  MemberDTOSchema,
  MemberRoleUpdateRequestSchema,
  MemberRoleUpdateResponseSchema,
  MembersResponseSchema,
  OrganizationDTOSchema,
  OrganizationDomainSchema,
  OrganizationIdParamSchema,
  OrganizationTokenResponseSchema,
  OrganizationListResponseSchema,
  OrganizationValidationRequestSchema,
  OrganizationValidationResponseSchema,
  RevokeInvitationRequestSchema,
  RevokeInvitationResponseSchema,
} from "../lib/organizations/contracts";

const organization = {
  organization_id: 12,
  organization_name: "Example Corp",
  root_domain: "example.com",
  verified: 1,
  granted_role: "internal_owner",
  last_scan_id: null,
};

const member = {
  userId: 7,
  email: "auditor@example.com",
  grantedRole: "external_auditor",
  joinedAt: "2026-11-26T10:00:00.000Z",
  invitedByEmail: "owner@example.com",
};

const invitation = {
  id: 31,
  tenant_id: 9,
  organization_id: 12,
  email: "auditor@example.com",
  role: "external_auditor",
  token: "invite-1234567890",
  status: "PENDING",
  accepted: 0,
  accepted_by: null,
  invited_by: 7,
  created_at: "2026-11-26T10:00:00.000Z",
  expires_at: "2026-12-03T10:00:00.000Z",
};

describe("organization DTO contracts", () => {
  test("accepts the backend organization list envelope", () => {
    expect(
      OrganizationListResponseSchema.safeParse({ data: [organization] })
        .success,
    ).toBe(true);
    expect(
      OrganizationListResponseSchema.safeParse({
        data: [{ ...organization, granted_role: "owner" }],
      }).success,
    ).toBe(false);
    expect(
      OrganizationListResponseSchema.safeParse({
        data: [{ ...organization, verified: true }],
      }).success,
    ).toBe(false);
  });

  test("validates organization, member and invitation DTOs", () => {
    expect(OrganizationDTOSchema.safeParse(organization).success).toBe(true);
    expect(MemberDTOSchema.safeParse(member).success).toBe(true);
    expect(InvitationDTOSchema.safeParse(invitation).success).toBe(true);

    expect(MembersResponseSchema.safeParse({ members: [member] }).success).toBe(
      true,
    );
    expect(
      InvitationsResponseSchema.safeParse({ invites: [invitation] }).success,
    ).toBe(true);

    expect(
      MemberDTOSchema.safeParse({ ...member, grantedRole: "owner" }).success,
    ).toBe(false);
    expect(
      InvitationDTOSchema.safeParse({ ...invitation, status: "REVOKED" })
        .success,
    ).toBe(false);
    expect(
      InvitationDTOSchema.safeParse({ ...invitation, accepted: 2 }).success,
    ).toBe(false);
  });

  test("accepts only positive integer organization route identifiers", () => {
    expect(OrganizationIdParamSchema.safeParse("12").data).toBe(12);
    for (const value of ["0", "-1", "1.5", "1e2", "abc", ""]) {
      expect(OrganizationIdParamSchema.safeParse(value).success).toBe(false);
    }
  });
});

describe("organization token response contract", () => {
  test("validates the backend organization token response envelope", () => {
    expect(OrganizationDomainSchema.safeParse("example.com").success).toBe(
      true,
    );
    expect(OrganizationDomainSchema.safeParse("").success).toBe(false);

    expect(
      OrganizationTokenResponseSchema.safeParse({
        success: true,
        data: {
          id: 12,
          name: "Example Corp",
          rootDomain: "example.com",
          verification_token: "radar-challenge-123456",
          verified: 0,
        },
      }).success,
    ).toBe(true);

    expect(
      OrganizationTokenResponseSchema.safeParse({
        success: true,
        data: {
          id: 12,
          name: "Example Corp",
          rootDomain: "example.com",
          verification_token: null,
          verified: 1,
        },
      }).success,
    ).toBe(true);

    expect(
      OrganizationTokenResponseSchema.safeParse({
        success: true,
        data: {
          id: 12,
          name: "Example Corp",
          rootDomain: "example.com",
          verification_token: 42,
          verified: 0,
        },
      }).success,
    ).toBe(false);
  });
});

describe("organization and membership request contracts", () => {
  test("restricts invitations to the backend's allowed invitation roles", () => {
    const valid = {
      orgId: 12,
      email: "auditor@example.com",
      role: "external_auditor",
    };
    expect(InviteMemberRequestSchema.safeParse(valid).success).toBe(true);
    expect(InvitableRoleSchema.safeParse("viewer").success).toBe(true);
    expect(
      InviteMemberRequestSchema.safeParse({ ...valid, role: "internal_owner" })
        .success,
    ).toBe(false);
    expect(
      InviteMemberRequestSchema.safeParse({ ...valid, orgId: 0 }).success,
    ).toBe(false);
    expect(
      InviteMemberRequestSchema.safeParse({ ...valid, extra: true }).success,
    ).toBe(false);
  });

  test("validates role update against the exact backend request shape", () => {
    const valid = { orgId: 12, targetUserId: 7, newRole: "viewer" };
    expect(MemberRoleUpdateRequestSchema.safeParse(valid).success).toBe(true);
    expect(GrantedRoleSchema.safeParse("banned").success).toBe(true);
    expect(
      MemberRoleUpdateRequestSchema.safeParse({ ...valid, newRole: "owner" })
        .success,
    ).toBe(false);
    expect(
      MemberRoleUpdateRequestSchema.safeParse({
        orgId: 12,
        userId: 7,
        role: "viewer",
      }).success,
    ).toBe(false);
    expect(
      MemberRoleUpdateRequestSchema.safeParse({ ...valid, memberId: 7 })
        .success,
    ).toBe(false);
  });

  test("validates invitation revocation and acceptance inputs", () => {
    const revoke = { orgId: 12, targetUserId: 9, token: invitation.token };
    expect(RevokeInvitationRequestSchema.safeParse(revoke).success).toBe(true);
    expect(
      RevokeInvitationRequestSchema.safeParse({ ...revoke, targetUserId: 0 })
        .success,
    ).toBe(false);
    expect(
      InvitationAcceptQuerySchema.safeParse({ token: invitation.token })
        .success,
    ).toBe(true);
    expect(
      InvitationAcceptQuerySchema.safeParse({ token: [invitation.token] })
        .success,
    ).toBe(false);
  });

  test("validates ownership verification request fields", () => {
    expect(
      OrganizationValidationRequestSchema.safeParse({
        domain: "example.com",
        method: "dns",
      }).success,
    ).toBe(true);
    expect(
      OrganizationValidationRequestSchema.safeParse({
        domain: "example.com",
        method: "invalid",
      }).success,
    ).toBe(false);
    expect(
      OrganizationValidationRequestSchema.safeParse({
        domain: "example.com",
        demoBypass: true,
      }).success,
    ).toBe(false);
    expect(
      OrganizationValidationRequestSchema.safeParse({ domain: "" }).success,
    ).toBe(false);
  });
});

describe("organization mutation response contracts", () => {
  test("validates invitation creation and member role update responses", () => {
    expect(
      InviteMemberResponseSchema.safeParse({
        message: "invitation sent",
        data: { id: 31, token: invitation.token },
      }).success,
    ).toBe(true);

    expect(
      InviteMemberResponseSchema.safeParse({
        message: "invitation sent",
        data: { id: "31", token: invitation.token },
      }).success,
    ).toBe(false);

    expect(
      MemberRoleUpdateResponseSchema.safeParse({ body: true }).success,
    ).toBe(true);
    expect(
      MemberRoleUpdateResponseSchema.safeParse({ body: false }).success,
    ).toBe(false);
  });

  test("validates invitation revocation, acceptance and organization validation responses", () => {
    expect(
      RevokeInvitationResponseSchema.safeParse({
        message: "invitation revoked",
      }).success,
    ).toBe(true);
    expect(
      InvitationAcceptResponseSchema.safeParse({
        message: "invitation accepted",
        data: true,
      }).success,
    ).toBe(true);
    expect(
      InvitationAcceptResponseSchema.safeParse({
        message: "invitation accepted",
        data: "true",
      }).success,
    ).toBe(false);
    expect(
      OrganizationValidationResponseSchema.safeParse({
        message: "The organization was validated",
        domain: "example.com",
      }).success,
    ).toBe(true);
  });
});
