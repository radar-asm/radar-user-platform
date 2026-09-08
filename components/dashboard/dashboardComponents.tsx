"use client"
import { DataTable } from "./data-table";
import React, { useCallback, useEffect, useState } from "react";
import { useAsyncScannerLogic } from "./useScanner";
import { useScannerVulnMetrics } from "./useScanner";
import OrgValidationModal from "./OrgValidationModal";
import { useAuth } from "@/context/AuthContext";
import { MiddleDashboardPanel } from './middleDashboardPanel';
import { DashboardCard } from './container';
import { InitialHosts, MetricCard } from '@/app/types';

export function DashboardClientComponentContainer({
  initialHosts,
}: {
  initialHosts: InitialHosts;
}) {
  const { user } = useAuth();
  const [validationRequest, setValidationRequest] = useState<{ domain: string; message: string } | null>(null);
  const isMsspAuditor = user?.tenant_type === "mssp_auditor";

  const handleRequiresValidation = useCallback((domain: string, message: string) => {
    setValidationRequest({ domain, message });
  }, []);

  const { loading, hosts, handleStartScan } = useAsyncScannerLogic(
    initialHosts,
    handleRequiresValidation
  );

  const { cardsData } = useScannerVulnMetrics(hosts);

  return (
    <>
      <div
        className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 transition-opacity duration-300 ${loading ? "opacity-60" : "opacity-100"}`}
      >
        {cardsData.map((item: MetricCard) => (
          <DashboardCard item={item} key={item.id} loading={loading} />
        ))}
      </div>
      <MiddleDashboardPanel
        onStartScan={handleStartScan}
        loading={loading}
      />
      <DataTable data={hosts} loading={loading} />

      {!isMsspAuditor && (
        <OrgValidationModal
          open={Boolean(validationRequest)}
          onOpenChange={(open: boolean) => {
            if (!open) setValidationRequest(null);
          }}
          domain={validationRequest?.domain ?? ""}
          message={validationRequest?.message ?? ""}
          onValidated={() => setValidationRequest(null)}
        />
      )}

    </>
  );
}