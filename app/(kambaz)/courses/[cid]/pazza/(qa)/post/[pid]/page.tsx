"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import * as client from "../../../client";
import { usePazzaStore } from "../../../store";
import type { PostDetail } from "../../../types";
import PostView from "../../../components/PostView";

type LoadState = { pid: string; post: PostDetail | null; error: string; notFound: boolean };

/** Fetches a post; never throws. */
async function loadPost(pid: string): Promise<LoadState> {
  try {
    return { pid, post: await client.findPost(pid), error: "", notFound: false };
  } catch (e) {
    const status = (e as { response?: { status?: number } })?.response?.status;
    return { pid, post: null, error: client.errorOf(e).message, notFound: status === 404 };
  }
}

/** Post Screen: shows the selected post with its answers and follow-up discussions. */
export default function PostPage() {
  const { cid, pid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const postId = typeof pid === "string" ? pid : "";
  const reloadPosts = usePazzaStore((s) => s.reloadPosts);
  const [state, setState] = useState<LoadState>({
    pid: "",
    post: null,
    error: "",
    notFound: false,
  });

  /** Refetch the post after a change (answers, discussions, edits). */
  const fetchPost = useCallback(async () => {
    setState(await loadPost(postId));
  }, [postId]);

  useEffect(() => {
    if (!postId) return;
    let cancelled = false;
    loadPost(postId).then((next) => {
      if (cancelled) return;
      setState(next);
      // findPost marks the post as viewed: refresh the list so it is no longer unread.
      if (next.post) reloadPosts().catch(() => {});
    });
    return () => {
      cancelled = true;
    };
  }, [postId, reloadPosts]);

  if (state.pid !== postId) {
    return <div className="p-4 text-neutral-500">Loading post…</div>;
  }
  if (state.notFound) {
    return (
      <div id="wd-pazza-post-not-found" className="p-4 text-neutral-600">
        This post does not exist or was deleted.
      </div>
    );
  }
  if (state.error || !state.post) {
    return (
      <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        {state.error || "Could not load the post."}
      </div>
    );
  }
  return (
    <PostView
      key={state.post._id}
      cid={courseId}
      post={state.post}
      onChange={fetchPost}
    />
  );
}
