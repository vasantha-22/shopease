import { Suspense } from "react";
import ResetPasswordPageClient from "./page-client";

function ResetPasswordLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-16 text-slate-900 sm:px-6">
      <p className="text-sm text-slate-500">Loading...</p>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<ResetPasswordLoading />}>
      <ResetPasswordPageClient />
    </Suspense>
  );
}
