// components/auth/LoginButton.tsx
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function LoginButton() {
    return (
        <Button
            asChild
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-semibold text-xs"
        >
            <Link href="/dashboard">
                Sign In <ArrowRight className="w-3 h-3 ml-1" />
            </Link>
        </Button>
    );
}