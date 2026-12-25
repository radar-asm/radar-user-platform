import {
  fetchActionableFindings,
  type ActionableFindingsCollection,
  type ActionableFindingsPages,
  type ActionableFindingsQuery,
} from "@/components/(platform)/dashboard/actionable-finding/actionable-findings-api";
import type { ActionableFindingsResponse } from "@/components/(platform)/dashboard/actionable-finding/actionableFindingsContracts";
import { useCallback, useEffect, useMemo, useState } from "react";

const INITIAL_PAGES: ActionableFindingsPages = {
  ports: 1,
  ips: 1,
  changes: 1,
};

interface PageSelection {
  contextKey: string | null;
  pages: ActionableFindingsPages;
}

type ActionableFindingsResource =
  | {
      key: string;
      status: "success";
      data: ActionableFindingsResponse;
    }
  | {
      key: string;
      status: "error";
      message: string;
    };

function useActionableFindingsPages(contextKey: string | null) {
  const [selection, setSelection] = useState<PageSelection>({
    contextKey: null,
    pages: INITIAL_PAGES,
  });
  const pages =
    selection.contextKey === contextKey ? selection.pages : INITIAL_PAGES;

  const changePage = useCallback(
    (collection: ActionableFindingsCollection, page: number): void => {
      if (contextKey === null || page < 1) return;

      setSelection((current) => ({
        contextKey,
        pages: {
          ...(current.contextKey === contextKey
            ? current.pages
            : INITIAL_PAGES),
          [collection]: page,
        },
      }));
    },
    [contextKey],
  );

  return { pages, changePage };
}

function useActionableFindingsRequest(query: ActionableFindingsQuery | null) {
  const [resource, setResource] = useState<ActionableFindingsResource | null>(
    null,
  );

  useEffect(() => {
    if (query === null) return;

    const controller = new AbortController();
    void fetchActionableFindings(query, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setResource({ key: query.key, status: "success", data });
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;

        console.error("[Actionable Findings] Request failed:", reason);
        const message =
          reason instanceof Error
            ? reason.message
            : "Unable to load actionable findings.";
        setResource({ key: query.key, status: "error", message });
      });

    return () => {
      controller.abort();
    };
  }, [query]);

  const currentResource =
    query !== null && resource !== null && resource.key === query.key
      ? resource
      : null;

  return {
    data: currentResource?.status === "success" ? currentResource.data : null,
    error: currentResource?.status === "error" ? currentResource.message : null,
    loading: query !== null && currentResource === null,
  };
}

export function useActionableFindings({
  organizationId,
  scanId,
  scanActive,
}: {
  organizationId: number | undefined;
  scanId: number | null;
  scanActive: boolean;
}) {
  const contextKey =
    organizationId === undefined
      ? null
      : [String(organizationId), String(scanId ?? "initial")].join(":");
  const { pages, changePage } = useActionableFindingsPages(contextKey);
  const query = useMemo<ActionableFindingsQuery | null>(() => {
    if (organizationId === undefined || contextKey === null || scanActive) {
      return null;
    }

    return {
      organizationId,
      pages,
      key: JSON.stringify([contextKey, pages]),
    };
  }, [contextKey, organizationId, pages, scanActive]);
  const request = useActionableFindingsRequest(query);

  return { ...request, changePage };
}
