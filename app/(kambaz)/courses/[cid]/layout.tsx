"use client";
import { ReactNode, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import { useCoursesStore } from "../../store/coursesStore";
import { useAccountContext } from "../../account/AccountContext";
import { isEnrolled, useEnrollmentsStore } from "../../store/enrollmentsStore";
import * as client from "../client";

export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const courses = useCoursesStore((state) => state.courses);
  const course = courses.find((c) => c._id === courseId);
  const setCourses = useCoursesStore((state) => state.setCourses);
  // opening a course URL directly skips the Dashboard, so fill the cache here
  useEffect(() => {
    if (courses.length === 0) {
      client.fetchAllCourses().then(setCourses);
    }
  }, [courses.length, setCourses]);
  const [showCourseNav, setShowCourseNav] = useState(true);
  // TODO §4.10.7
  const { currentUser } = useAccountContext();
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
  const [enrollmentsLoaded, setEnrollmentsLoaded] = useState(false);
  // enrollments live on the server; wait for them before redirecting
  useEffect(() => {
    client.findAllEnrollments().then((data) => {
      setEnrollments(data);
      setEnrollmentsLoaded(true);
    });
  }, [setEnrollments]);
  const router = useRouter();
  const allowed =
    !currentUser ||
    !enrollmentsLoaded ||
    isEnrolled(enrollments, currentUser._id, courseId);
  useEffect(() => {
    if (!allowed) router.replace("/dashboard");
  }, [allowed, router]);
  if (!allowed) return null;
  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 inline cursor-pointer text-xl"
          onClick={() => setShowCourseNav(!showCourseNav)}
          title="Toggle course navigation"
        />
        <Breadcrumb course={course} />
        {/* With AI §3.10.4 */}
        <span className="ms-2 text-base text-neutral-500">({course?._id})</span>
      </h2>
      <hr className="my-3" />
      <div className="flex gap-4">
        {showCourseNav ? (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={courseId} />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
