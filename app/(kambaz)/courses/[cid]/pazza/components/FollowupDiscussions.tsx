"use client";
import { useMemo, useState } from "react";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../client";
import { usePazzaStore } from "../store";
import type { Discussion, PostDetail } from "../types";
import { formatDateTime, isInstructor, roleLabel } from "../utils";
import ActionsMenu from "./ActionsMenu";

type ChildMap = Map<string | null, Discussion[]>;

/** Follow-up discussions with nested replies (questions and notes). */
export default function FollowupDiscussions({
  post,
  onChange,
}: {
  post: PostDetail;
  onChange: () => Promise<void>;
}) {
  const bump = usePazzaStore((s) => s.bump);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const children: ChildMap = useMemo(() => {
    const ids = new Set(post.discussions.map((d) => d._id));
    const map: ChildMap = new Map();
    const sorted = [...post.discussions].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    for (const d of sorted) {
      // Orphans (parent missing) are shown at the top level rather than lost.
      const key = d.parent && ids.has(d.parent) ? d.parent : null;
      map.set(key, [...(map.get(key) ?? []), d]);
    }
    return map;
  }, [post.discussions]);

  const changed = async () => {
    bump();
    await onChange();
  };

  const start = async () => {
    if (!text.trim()) {
      setError("Write something to start a discussion.");
      return;
    }
    setSaving(true);
    try {
      await client.createDiscussion(post._id, text.trim(), null);
      setText("");
      setError("");
      await changed();
    } catch (e) {
      setError(client.errorOf(e).message);
    } finally {
      setSaving(false);
    }
  };

  const topLevel = children.get(null) ?? [];

  return (
    <section id="wd-pazza-followups" className="rounded border border-neutral-300 bg-white">
      <h3 className="border-b border-neutral-200 bg-neutral-50 px-4 py-2 text-sm font-semibold text-neutral-800">
        Followup discussions
      </h3>
      <div className="divide-y divide-neutral-200">
        {topLevel.map((d) => (
          <div key={d._id} className="px-4 py-3">
            <DiscussionNode discussion={d} childMap={children} topLevel onChange={changed} />
          </div>
        ))}
      </div>
      <div className="space-y-2 border-t border-neutral-200 px-4 py-3">
        <label htmlFor="wd-pazza-new-followup" className="block text-sm font-medium text-neutral-700">
          Start a new followup discussion
        </label>
        <textarea
          id="wd-pazza-new-followup"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          placeholder="Compose a new followup discussion"
          className="w-full rounded border border-neutral-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none"
        />
        <button
          type="button"
          id="wd-pazza-new-followup-submit"
          onClick={start}
          disabled={saving}
          className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? "Posting…" : "Start discussion"}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    </section>
  );
}

function DiscussionNode({
  discussion,
  childMap,
  topLevel = false,
  onChange,
}: {
  discussion: Discussion;
  childMap: ChildMap;
  topLevel?: boolean;
  onChange: () => Promise<void>;
}) {
  const { currentUser } = useAccountContext();
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(discussion.text);
  const [replying, setReplying] = useState(false);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const canModify =
    !!currentUser && (currentUser._id === discussion.author || isInstructor(currentUser));
  const replies = childMap.get(discussion._id) ?? [];
  const noun = topLevel ? "discussion" : "reply";

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
      setError("");
      return true;
    } catch (e) {
      setError(client.errorOf(e).message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const setResolved = async (resolved: boolean) => {
    if (resolved === discussion.resolved) return;
    await run(async () => {
      await client.updateDiscussion(discussion._id, { resolved });
      await onChange();
    });
  };

  const startEdit = () => {
    setEditText(discussion.text);
    setEditing(true);
  };

  const saveEdit = async () => {
    if (!editText.trim()) {
      setError("Text cannot be empty.");
      return;
    }
    const ok = await run(async () => {
      await client.updateDiscussion(discussion._id, { text: editText.trim() });
      await onChange();
    });
    if (ok) setEditing(false);
  };

  const remove = async () => {
    const msg = replies.length
      ? `Delete this ${noun} and all of its replies?`
      : `Delete this ${noun}?`;
    if (!confirm(msg)) return;
    await run(async () => {
      await client.deleteDiscussion(discussion._id);
      await onChange();
    });
  };

  const sendReply = async () => {
    if (!reply.trim()) {
      setError("Write a reply first.");
      return;
    }
    const ok = await run(async () => {
      await client.createDiscussion(discussion.post, reply.trim(), discussion._id);
      await onChange();
    });
    if (ok) {
      setReply("");
      setReplying(false);
    }
  };

  const toggleClass = (active: boolean, color: "green" | "amber") =>
    `rounded border px-2 py-0.5 text-xs ${
      active
        ? color === "green"
          ? "border-green-600 bg-green-600 font-semibold text-white"
          : "border-amber-500 bg-amber-500 font-semibold text-white"
        : "border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-100"
    }`;

  return (
    <div className={topLevel ? "wd-pazza-discussion" : "wd-pazza-reply"}>
      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
        {topLevel && (
          <div className="mr-1 flex gap-1" role="group" aria-label="Resolved status">
            <button
              type="button"
              onClick={() => setResolved(true)}
              disabled={busy}
              aria-pressed={discussion.resolved}
              className={toggleClass(discussion.resolved, "green")}
            >
              Resolved
            </button>
            <button
              type="button"
              onClick={() => setResolved(false)}
              disabled={busy}
              aria-pressed={!discussion.resolved}
              className={toggleClass(!discussion.resolved, "amber")}
            >
              Unresolved
            </button>
          </div>
        )}
        <span className="font-semibold text-neutral-800">{discussion.authorName}</span>
        <span>({roleLabel(discussion.authorRole)})</span>
        <span>· {formatDateTime(discussion.createdAt)}</span>
        {canModify && !editing && (
          <span className="ml-auto">
            <ActionsMenu
              actions={[
                { label: "Edit", onClick: startEdit },
                { label: "Delete", onClick: remove, danger: true },
              ]}
            />
          </span>
        )}
      </div>

      {editing ? (
        <div className="mt-1 space-y-1">
          <label className="block text-xs font-semibold text-neutral-700">Edit {noun}</label>
          <textarea
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            rows={3}
            aria-label={`Edit ${noun}`}
            placeholder={`Edit ${noun}`}
            className="w-full rounded border border-neutral-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={saveEdit}
              disabled={busy}
              className="rounded bg-blue-600 px-3 py-0.5 text-xs text-white hover:bg-blue-700 disabled:opacity-50"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded border border-neutral-300 bg-white px-3 py-0.5 text-xs text-neutral-700 hover:bg-neutral-100"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-1 whitespace-pre-wrap break-words text-sm text-neutral-800">
          {discussion.text}
        </p>
      )}

      {replies.length > 0 && (
        <div className="mt-2 space-y-3 border-l-2 border-neutral-200 pl-4">
          {replies.map((r) => (
            <DiscussionNode key={r._id} discussion={r} childMap={childMap} onChange={onChange} />
          ))}
        </div>
      )}

      <div className={replies.length > 0 ? "mt-2 pl-4" : "mt-1"}>
        {replying ? (
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-neutral-700">Reply</label>
            <textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={2}
              autoFocus
              aria-label="Reply"
              placeholder="Reply to this followup discussion"
              className="w-full rounded border border-neutral-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={sendReply}
                disabled={busy}
                className="rounded bg-blue-600 px-3 py-0.5 text-xs text-white hover:bg-blue-700 disabled:opacity-50"
              >
                Reply
              </button>
              <button
                type="button"
                onClick={() => {
                  setReplying(false);
                  setReply("");
                }}
                className="rounded border border-neutral-300 bg-white px-3 py-0.5 text-xs text-neutral-700 hover:bg-neutral-100"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setReplying(true)}
            className="text-xs text-blue-600 hover:underline"
          >
            Reply
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
