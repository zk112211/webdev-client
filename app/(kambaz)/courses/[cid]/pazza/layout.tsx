"use client";
import { ReactNode, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAccountContext } from "../../../account/AccountContext";
import { usePazzaStore } from "./store";
import { errorOf } from "./client";
import PazzaNavBar from "./components/PazzaNavBar";

/**
 * Pazza shell: fixed Pazza Navigation Bar on top, screen content below.
 * The whole Pazza area has a fixed height so the bars never scroll and
 * only the inner columns do.
 */
export default function PazzaLayout({ children }: { children: ReactNode }) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const { currentUser } = useAccountContext();
  const load = usePazzaStore((s) => s.load);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!courseId || !currentUser) return;
    load(courseId).catch((e) => setError(errorOf(e).message));
  }, [courseId, currentUser, load]);

  if (!currentUser) {
    return <div className="p-4 text-neutral-600">Sign in to use Pazza.</div>;
  }
  return (
    <div
      id="wd-pazza"
      className="flex h-[calc(100vh-120px)] min-h-[480px] flex-col overflow-hidden rounded border border-neutral-300 bg-neutral-50"
    >
      <PazzaNavBar />
      {error && <div className="bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
