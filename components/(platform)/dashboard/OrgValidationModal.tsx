"use client";

import * as React from "react";
import type { OrgValidationModalProps } from "@/app/types";
import { usePathname, useSearchParams } from "next/navigation";
import { OrganizationValidationSheet } from "./OrganizationValidationSheet";
import { useOrganizationValidation } from "./useOrganizationValidation";

export default function OrgValidationModal({
  open,
  domain,
  message,
  onOpenChange,
  onValidated,
}: OrgValidationModalProps) {
  const validation = useOrganizationValidation({
    domain,
    open,
    onOpenChange,
    onValidated,
  });
  const pathname = usePathname();
  const searchParamsString = useSearchParams().toString();

  React.useEffect(() => {
    if (!open || !domain) return;

    const params = new URLSearchParams(searchParamsString);
    if (params.get("org") === domain) return;

    params.set("org", domain);
    window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
  }, [domain, open, pathname, searchParamsString]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) validation.reset();
    onOpenChange(nextOpen);
  };

  return (
    <OrganizationValidationSheet
      open={open}
      domain={domain}
      message={message}
      onOpenChange={handleOpenChange}
      onSubmit={validation.submit}
      submitDisabled={
        validation.submitting ||
        validation.tokenLoading ||
        Boolean(validation.tokenError)
      }
      method={validation.method}
      setMethod={validation.setMethod}
      submitting={validation.submitting}
      token={validation.token}
      tokenLoading={validation.tokenLoading}
      tokenError={validation.tokenError}
      error={validation.error}
      success={validation.success}
    />
  );
}
