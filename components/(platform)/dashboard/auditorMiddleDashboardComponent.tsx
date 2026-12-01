"use client";

import type { OrganizationDTO } from "@/app/types";
import { startScanAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/context/AuthContext";
import { useScanner } from "@/context/ScannerProvider";
import { useOrganization } from "@/context/organizationProvider";
import { TENANT_TYPES } from "@/helpers/dictionary";
import { ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type AuditorDashboardTab = "assigned" | "external";
type ExecuteScan = (target: string | undefined, isOsintMode: boolean) => void;

async function executeAuditorScan(
  target: string,
  isOsintMode: boolean,
  startScan: ReturnType<typeof useScanner>["startScan"],
  router: ReturnType<typeof useRouter>,
) {
  try {
    const result = await startScanAction();
    if (!result.authorized) {
      console.warn("Invalid session. Redirecting...");
      router.push("/login");
      return;
    }

    await startScan(target, isOsintMode);
  } catch (error: unknown) {
    console.error("Failed to start auditor scan:", error);
    toast.error("Something went wrong while connecting to the server");
  }
}

interface MiddleDashboardPanelProps {
  loading: boolean;
}

interface ExternalTargetTabProps {
  loading: boolean;
  inputTarget: string;
  onTargetChange: (target: string) => void;
  onExecuteScan: ExecuteScan;
}

function ExternalTargetTab({
  loading,
  inputTarget,
  onTargetChange,
  onExecuteScan,
}: ExternalTargetTabProps) {
  return (
    <TabsContent value="external" className="mt-0">
      <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
        <Input
          type="text"
          placeholder="e.g. target-domain.com"
          value={inputTarget}
          onChange={(event) => {
            onTargetChange(event.target.value);
          }}
          disabled={loading}
          className="h-10 flex-1 rounded-xl border-slate-200 bg-white font-sans text-xs text-slate-700 shadow-xs placeholder:text-slate-400 focus-visible:border-blue-600 focus-visible:ring-blue-600"
        />
        <Button
          type="button"
          onClick={() => {
            onExecuteScan(inputTarget.trim(), true);
          }}
          disabled={loading || !inputTarget.trim()}
          className="h-10 cursor-pointer rounded-xl bg-blue-600 font-sans text-xs font-medium text-white shadow-sm transition-all hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 sm:w-40"
        >
          {loading ? "Initializing OSINT..." : "OSINT Scan"}
        </Button>
        <Button
          type="button"
          disabled
          title="Deep scan requires verified technical ownership"
          className="flex h-10 cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 font-sans text-xs font-medium text-slate-400 shadow-none sm:w-56"
        >
          <ShieldAlert className="size-3.5 shrink-0 text-slate-400" />
          Deep Scan (Verification Required)
        </Button>
      </div>
    </TabsContent>
  );
}

interface AssignedOrganizationsTabProps {
  loading: boolean;
  organizations: OrganizationDTO[];
  activeOrg: OrganizationDTO | null;
  onSelectOrganization: (organizationId: number) => void;
  onExecuteScan: ExecuteScan;
}

function AssignedOrganizationSelector({
  organizations,
  activeOrg,
  onSelectOrganization,
}: Pick<
  AssignedOrganizationsTabProps,
  "organizations" | "activeOrg" | "onSelectOrganization"
>) {
  if (organizations.length === 0) {
    return (
      <Input
        placeholder="No assigned organizations found"
        disabled
        className="h-10 flex-1 rounded-xl border-slate-200 bg-slate-50 font-sans text-xs text-slate-400 shadow-none"
      />
    );
  }

  return (
    <Select
      value={
        activeOrg?.organization_id ? String(activeOrg.organization_id) : ""
      }
      onValueChange={(value) => {
        onSelectOrganization(Number(value));
      }}
    >
      <SelectTrigger className="h-10 flex-1 rounded-xl border-slate-200 bg-white font-sans text-xs text-slate-700 shadow-xs focus:border-blue-600 focus:ring-blue-600">
        <SelectValue placeholder="Select assigned organization..." />
      </SelectTrigger>
      <SelectContent className="rounded-2xl border-slate-200 bg-white font-sans text-xs text-slate-700 shadow-xl">
        {organizations.map((organization) => (
          <SelectItem
            key={organization.organization_id}
            value={String(organization.organization_id)}
            className="cursor-pointer rounded-lg focus:bg-blue-50 focus:text-blue-700"
          >
            {organization.root_domain}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function AssignedScanActions({
  loading,
  organizations,
  activeOrg,
  onExecuteScan,
}: Pick<
  AssignedOrganizationsTabProps,
  "loading" | "organizations" | "activeOrg" | "onExecuteScan"
>) {
  return (
    <>
      <Button
        type="button"
        onClick={() => {
          onExecuteScan(activeOrg?.root_domain.trim(), true);
        }}
        disabled={loading || !activeOrg || organizations.length === 0}
        className="h-10 cursor-pointer rounded-xl bg-blue-600 font-sans text-xs font-medium text-white shadow-sm transition-all hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 sm:w-40"
      >
        {loading ? "Initializing OSINT..." : "OSINT Scan"}
      </Button>
      <Button
        type="button"
        onClick={() => {
          onExecuteScan(activeOrg?.root_domain.trim(), false);
        }}
        disabled={
          loading ||
          !activeOrg ||
          !activeOrg.verified ||
          organizations.length === 0
        }
        className="h-10 cursor-pointer rounded-xl border border-blue-200 bg-white font-sans text-xs font-medium text-blue-600 shadow-xs transition-all hover:bg-slate-50 disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 sm:w-44"
      >
        {loading ? "Executing Deep Probe..." : "Deep Scan"}
      </Button>
    </>
  );
}

function AssignedOrganizationsTab({
  loading,
  organizations,
  activeOrg,
  onSelectOrganization,
  onExecuteScan,
}: AssignedOrganizationsTabProps) {
  return (
    <TabsContent value="assigned" className="mt-0">
      <div className="flex flex-col items-stretch gap-2.5 sm:flex-row sm:items-center">
        <AssignedOrganizationSelector
          organizations={organizations}
          activeOrg={activeOrg}
          onSelectOrganization={onSelectOrganization}
        />
        <AssignedScanActions
          loading={loading}
          organizations={organizations}
          activeOrg={activeOrg}
          onExecuteScan={onExecuteScan}
        />
      </div>
    </TabsContent>
  );
}

function AuditorTabsHeader({
  organizationCount,
}: {
  organizationCount: number;
}) {
  return (
    <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
          Auditor Target Scanner
        </h3>
        <p className="text-xs text-slate-400">
          Run passive OSINT on any domain or deep scans on assigned
          organizations.
        </p>
      </div>

      <TabsList className="grid w-full grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1 sm:w-72">
        <TabsTrigger
          value="external"
          className="cursor-pointer rounded-lg font-sans text-xs font-medium text-slate-500 transition-all data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-xs"
        >
          External Target
        </TabsTrigger>
        <TabsTrigger
          value="assigned"
          className="cursor-pointer rounded-lg font-sans text-xs font-medium text-slate-500 transition-all data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-xs"
        >
          Assigned Orgs ({organizationCount})
        </TabsTrigger>
      </TabsList>
    </div>
  );
}

export function AuditorMiddleDashboardPanelClientComponent({
  loading,
}: MiddleDashboardPanelProps) {
  const { user } = useAuth();
  const { startScan } = useScanner();
  const isMsspAuditor = user?.tenant_type === TENANT_TYPES.MSSP_AUDITOR;
  const { organizations, activeOrg, setActiveOrgId } = useOrganization();
  const router = useRouter();
  const [inputTarget, setInputTarget] = useState("");
  const [activeTab, setActiveTab] = useState<AuditorDashboardTab>(
    organizations.length > 0 ? "assigned" : "external",
  );

  const handleExecuteScan = (
    target: string | undefined,
    isOsintMode: boolean,
  ) => {
    if (!target || loading) {
      return;
    }

    void executeAuditorScan(target, isOsintMode, startScan, router);
  };

  function handleTabChange(value: string) {
    if (value === "assigned" || value === "external") {
      setActiveTab(value);
    }
  }

  if (!isMsspAuditor) {
    return null;
  }

  return (
    <Card className="mb-6 rounded-2xl border border-slate-200/80 bg-white font-sans text-slate-700 shadow-sm">
      <CardContent className="pt-4 pb-4">
        <Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          className="w-full"
        >
          <AuditorTabsHeader organizationCount={organizations.length} />
          <ExternalTargetTab
            loading={loading}
            inputTarget={inputTarget}
            onTargetChange={setInputTarget}
            onExecuteScan={handleExecuteScan}
          />
          <AssignedOrganizationsTab
            loading={loading}
            organizations={organizations}
            activeOrg={activeOrg}
            onSelectOrganization={setActiveOrgId}
            onExecuteScan={handleExecuteScan}
          />
        </Tabs>
      </CardContent>
    </Card>
  );
}
