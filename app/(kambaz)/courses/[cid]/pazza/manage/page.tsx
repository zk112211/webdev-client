"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAccountContext } from "../../../../account/AccountContext";
import { isInstructor } from "../utils";
import ManageFolders from "../components/ManageFolders";

const TABS = [
  "General Settings",
  "Customize Q&A",
  "Manage Folders",
  "Manage Enrollment",
  "Create Groups",
  "Customize Course Page",
  "Pazza Network Settings",
];
const ACTIVE_TAB = "Manage Folders";

/** Manage Class Screen (instructors only). Only the Manage Folders tab is implemented. */
export default function ManageClassPage() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const allowed = isInstructor(currentUser);

  useEffect(() => {
    if (currentUser && !allowed) router.replace(`/courses/${courseId}/pazza`);
  }, [currentUser, allowed, courseId, router]);

  if (!allowed) {
    return <div className="p-4 text-neutral-600">Instructors only.</div>;
  }

  return (
    <div id="wd-pazza-manage-class" className="min-h-0 flex-1 overflow-y-auto bg-white">
      <nav
        id="wd-pazza-manage-tabs"
        aria-label="Manage class"
        className="flex flex-wrap gap-1 border-b border-neutral-300 bg-neutral-100 px-4 pt-2"
      >
        {TABS.map((tab) => {
          const active = tab === ACTIVE_TAB;
          return (
            <button
              key={tab}
              type="button"
              disabled={!active}
              aria-current={active ? "page" : undefined}
              title={active ? undefined : "Not available"}
              className={
                active
                  ? "-mb-px rounded-t border border-b-white border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-blue-700"
                  : "cursor-not-allowed px-3 py-2 text-sm text-neutral-400"
              }
            >
              {tab}
            </button>
          );
        })}
      </nav>
      <div className="p-4">
        <ManageFolders courseId={courseId} />
      </div>
    </div>
  );
}
