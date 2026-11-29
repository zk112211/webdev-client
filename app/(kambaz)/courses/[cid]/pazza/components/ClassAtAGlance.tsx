"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { usePazzaStore } from "../store";
import * as client from "../client";
import type { Stats } from "../types";

/** Class at a Glance: shown on the Post Screen when no post is selected. */
export default function ClassAtAGlance() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const version = usePazzaStore((s) => s.version);
  const postCount = usePazzaStore((s) => s.posts.length);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;
    client
      .findStats(courseId)
      .then((s) => {
        if (!cancelled) {
          setStats(s);
          setError("");
        }
      })
      .catch((e) => {
        if (!cancelled) setError(client.errorOf(e).message);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId, version, postCount]);

  return (
    <div id="wd-pazza-class-at-a-glance" className="mx-auto max-w-3xl">
      <h2 className="mb-4 text-xl font-semibold text-neutral-800">Class at a Glance</h2>
      {error && <div className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      {!stats && !error && <div className="text-sm text-neutral-500">Loading...</div>}
      {stats && (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <StatusCard
              id="wd-pazza-stat-unread"
              ok={stats.unread === 0}
              text={stats.unread === 0 ? "No unread posts" : `${stats.unread} unread post${stats.unread === 1 ? "" : "s"}`}
            />
            <StatusCard
              id="wd-pazza-stat-unanswered"
              ok={stats.unanswered === 0}
              text={
                stats.unanswered === 0
                  ? "No unanswered posts"
                  : `${stats.unanswered} unanswered post${stats.unanswered === 1 ? "" : "s"}`
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <NumberCard id="wd-pazza-stat-total" value={stats.total} label="total posts" />
            <NumberCard id="wd-pazza-stat-instructor" value={stats.instructorResponses} label="instructor responses" />
            <NumberCard id="wd-pazza-stat-student" value={stats.studentResponses} label="student responses" />
            <NumberCard id="wd-pazza-stat-enrolled" value={stats.studentsEnrolled} label="students enrolled" />
          </div>
        </>
      )}
    </div>
  );
}

function StatusCard({ id, ok, text }: { id: string; ok: boolean; text: string }) {
  return (
    <div
      id={id}
      className={`flex items-center gap-2 rounded border px-4 py-3 text-sm font-medium ${
        ok ? "border-green-200 bg-green-50 text-green-800" : "border-amber-200 bg-amber-50 text-amber-800"
      }`}
    >
      <span aria-hidden>{ok ? "✓" : "!"}</span>
      {text}
    </div>
  );
}

function NumberCard({ id, value, label }: { id: string; value: number; label: string }) {
  return (
    <div id={id} className="rounded border border-neutral-200 bg-neutral-50 px-4 py-3 text-center">
      <div className="text-2xl font-bold text-neutral-900">{value}</div>
      <div className="text-xs text-neutral-600">{label}</div>
    </div>
  );
}
