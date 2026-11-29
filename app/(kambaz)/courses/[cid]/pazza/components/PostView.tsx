"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../client";
import { usePazzaStore } from "../store";
import type { PostDetail, PostInput } from "../types";
import { formatDateTime, isInstructor, roleLabel } from "../utils";
import { HtmlView } from "./RichText";
import ActionsMenu from "./ActionsMenu";
import PostEditor from "./PostEditor";
import AnswerSections from "./AnswerSections";
import FollowupDiscussions from "./FollowupDiscussions";

/** The selected post: header, answers (questions only) and follow-up discussions. */
export default function PostView({
  cid,
  post,
  onChange,
}: {
  cid: string;
  post: PostDetail;
  /** Refetch the post after anything changed. */
  onChange: () => Promise<void>;
}) {
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const folders = usePazzaStore((s) => s.folders);
  const upsertPost = usePazzaStore((s) => s.upsertPost);
  const removePost = usePazzaStore((s) => s.removePost);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  const canModify = !!currentUser && (currentUser._id === post.author || isInstructor(currentUser));
  const isQuestion = post.type === "QUESTION";
  const folderNames = post.folders
    .map((id) => folders.find((f) => f._id === id)?.name)
    .filter((n): n is string => !!n);

  const initial: PostInput = {
    type: post.type,
    summary: post.summary,
    details: post.details,
    folders: post.folders,
    visibility: post.visibility,
    visibleTo: post.visibleTo,
    visibleToInstructors: post.visibleToInstructors,
  };

  const save = async (input: PostInput) => {
    // PostEditor shows its own errors, so let failures propagate to it.
    const updated = await client.updatePost(post._id, input);
    upsertPost(updated);
    setEditing(false);
    await onChange();
  };

  const remove = async () => {
    if (!confirm("Delete this post? Its answers and discussions will be deleted too.")) return;
    try {
      await client.deletePost(post._id);
      removePost(post._id);
      router.push(`/courses/${cid}/pazza`);
    } catch (e) {
      setError(client.errorOf(e).message);
    }
  };

  return (
    <div id="wd-pazza-post-view" className="mx-auto max-w-4xl space-y-4">
      <article className="rounded border border-neutral-300 bg-white">
        {editing ? (
          <div className="p-4">
            <PostEditor
              mode="edit"
              postId={post._id}
              initial={initial}
              onSubmit={save}
              onCancel={() => setEditing(false)}
            />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-2">
              <span
                id="wd-pazza-post-type"
                className="text-sm font-semibold uppercase tracking-wide text-neutral-600"
              >
                {isQuestion ? "question" : "note"}
              </span>
              <span id="wd-pazza-post-views" className="text-xs text-neutral-500">
                {post.viewCount} {post.viewCount === 1 ? "view" : "views"}
              </span>
            </div>
            <div className="px-4 py-3">
              <h2 id="wd-pazza-post-summary" className="mb-2 text-xl font-bold text-neutral-900">
                {post.summary}
              </h2>
              <HtmlView html={post.details} className="text-neutral-800" />
              {folderNames.length > 0 && (
                <div id="wd-pazza-post-folders" className="mt-3 flex flex-wrap gap-1">
                  {folderNames.map((name) => (
                    <span
                      key={name}
                      className="rounded bg-neutral-200 px-2 py-0.5 text-xs text-neutral-700"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 bg-neutral-50 px-4 py-2">
              <div className="flex items-center gap-2">
                {canModify && (
                  <>
                    <button
                      type="button"
                      id="wd-pazza-post-edit"
                      onClick={() => setEditing(true)}
                      className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
                    >
                      Edit
                    </button>
                    <ActionsMenu
                      id="wd-pazza-post-actions"
                      actions={[
                        { label: "Edit", onClick: () => setEditing(true) },
                        { label: "Delete", onClick: remove, danger: true },
                      ]}
                    />
                  </>
                )}
              </div>
              <div id="wd-pazza-post-author" className="text-xs text-neutral-600">
                Posted by <span className="font-semibold">{post.authorName}</span> (
                {roleLabel(post.authorRole)}) · {formatDateTime(post.createdAt)}
              </div>
            </div>
          </>
        )}
        {error && <div className="px-4 pb-2 text-sm text-red-600">{error}</div>}
      </article>

      {isQuestion && <AnswerSections post={post} onChange={onChange} />}

      <FollowupDiscussions post={post} onChange={onChange} />
    </div>
  );
}
