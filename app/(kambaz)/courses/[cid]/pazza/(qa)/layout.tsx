"use client";
import { ReactNode } from "react";
import FolderFilters from "../components/FolderFilters";
import PostListSidebar from "../components/PostListSidebar";

/** Questions & Answers Screen: folder bar, List of Posts on the left, Post Screen on the right. */
export default function QaLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <FolderFilters />
      <div className="flex min-h-0 flex-1">
        <PostListSidebar />
        <main id="wd-pazza-post-screen" className="min-w-0 flex-1 overflow-y-auto bg-white p-4">
          {children}
        </main>
      </div>
    </>
  );
}
