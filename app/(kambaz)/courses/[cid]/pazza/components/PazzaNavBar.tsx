"use client";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useAccountContext } from "../../../../account/AccountContext";
import { useCoursesStore } from "../../../../store/coursesStore";
import { isInstructor } from "../utils";

/** Pazza Navigation Bar: logo, course, tabs, current user. Never scrolls. */
export default function PazzaNavBar() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const pathname = usePathname() ?? "";
  const { currentUser } = useAccountContext();
  const course = useCoursesStore((s) => s.courses.find((c) => c._id === courseId));
  const base = `/courses/${courseId}/pazza`;
  const onManage = pathname.startsWith(`${base}/manage`);

  const tabClass = (active: boolean) =>
    `whitespace-nowrap border-b-2 px-3 py-3 text-sm ${
      active
        ? "border-white font-bold text-white"
        : "border-transparent text-neutral-300 hover:text-white"
    }`;

  return (
    <nav
      id="wd-pazza-navbar"
      className="flex shrink-0 items-center gap-2 overflow-x-auto bg-neutral-800 px-4 text-white"
    >
      <Link href={base} id="wd-pazza-logo" className="mr-2 text-xl font-bold tracking-tight text-white">
        pazza
      </Link>
      <span
        id="wd-pazza-course-name"
        className="mr-3 max-w-[320px] truncate text-sm font-semibold text-neutral-100"
        title={course ? `${course.number} ${course.name}` : courseId}
      >
        {course ? [course.number, course.name].filter(Boolean).join(" ") : courseId}
      </span>
      <Link href={base} id="wd-pazza-tab-qa" className={tabClass(!onManage)}>
        Q&amp;A
      </Link>
      <span
        id="wd-pazza-tab-resources"
        aria-disabled="true"
        className="cursor-not-allowed whitespace-nowrap px-3 py-3 text-sm text-neutral-500"
      >
        Resources
      </span>
      <span
        id="wd-pazza-tab-statistics"
        aria-disabled="true"
        className="cursor-not-allowed whitespace-nowrap px-3 py-3 text-sm text-neutral-500"
      >
        Statistics
      </span>
      {isInstructor(currentUser) && (
        <Link href={`${base}/manage`} id="wd-pazza-tab-manage" className={tabClass(onManage)}>
          Manage Class
        </Link>
      )}
      <span id="wd-pazza-current-user" className="ml-auto whitespace-nowrap pl-4 text-sm text-neutral-100">
        {currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : ""}
      </span>
    </nav>
  );
}
