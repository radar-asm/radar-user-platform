"use client";

import { Suspense } from "react";
import { SignupFormContent } from "./signup-form-content";

function SignupFallback() {
  return (
    <div className="w-full max-w-5xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-500 rounded-2xl shadow-sm">
      &gt; INITIALIZING_PROVISIONING_SCOPE...
    </div>
  );
}

export default function SignupForm() {
  return (
    <div className="relative min-h-[calc(100vh-8rem)] w-full flex items-center justify-center p-4 bg-[#f2f4f7] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px]">
      <Suspense fallback={<SignupFallback />}>
        <SignupFormContent />
      </Suspense>
    </div>
  );
}
