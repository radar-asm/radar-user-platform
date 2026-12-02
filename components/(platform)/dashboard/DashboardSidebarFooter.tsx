"use client";

import type { Dispatch, MouseEventHandler, SetStateAction } from "react";
import type { User } from "@/app/types";
import { Button } from "@/components/ui/button";
import { SidebarFooter, SidebarMenuButton } from "@/components/ui/sidebar";
import { TENANT_TYPES } from "@/helpers/dictionary";
import { LogOut, Plus } from "lucide-react";

interface DashboardSidebarFooterProps {
  domainInput: string;
  onDomainInputChange: Dispatch<SetStateAction<string>>;
  onLogout: MouseEventHandler<HTMLButtonElement>;
  onRequestValidation: (domain: string) => void;
  user: User;
}

export function DashboardSidebarFooter({
  domainInput,
  onDomainInputChange,
  onLogout,
  onRequestValidation,
  user,
}: DashboardSidebarFooterProps) {
  return (
    <SidebarFooter className="border-t border-slate-100 text-slate-500 bg-white p-3 space-y-2">
      {user.tenant_type === TENANT_TYPES.COMPANY_INTERNAL ? (
        <div className="space-y-1.5 group-data-[collapsible=icon]:hidden">
          <input
            type="text"
            value={domainInput}
            onChange={(event) => {
              onDomainInputChange(event.target.value);
            }}
            placeholder="example.com"
            aria-label="Organization domain"
            className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-center gap-1.5 rounded-xl border-slate-200 bg-white hover:bg-blue-200 text-slate-700 font-medium text-xs h-9 shadow-2xs cursor-pointer"
            onClick={() => {
              onRequestValidation(domainInput);
            }}
          >
            <Plus className="size-3.5 text-slate-500" />
            Add Organization
          </Button>
        </div>
      ) : null}
      <SidebarMenuButton
        onClick={onLogout}
        className="rounded-xl hover:bg-slate-100 hover:text-rose-600 text-slate-600 font-sans text-xs transition-colors h-9 px-2 cursor-pointer"
      >
        <LogOut className="size-3.5 shrink-0 ml-1 text-slate-400 group-data-[collapsible=icon]:hidden" />
        <span className="truncate group-data-[collapsible=icon]:hidden font-medium">
          {user.email}
        </span>
      </SidebarMenuButton>
    </SidebarFooter>
  );
}
