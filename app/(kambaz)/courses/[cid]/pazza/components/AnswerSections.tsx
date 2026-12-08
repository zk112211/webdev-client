"use client";
import { useState } from "react";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../client";
import { usePazzaStore } from "../store";
import type { Answer, PostDetail } from "../types";
import { formatDateTime, isBlankHtml, isInstructor, roleLabel } from "../utils";
import { HtmlView, RichTextEditor } from "./RichText";
import ActionsMenu from "./ActionsMenu";

type Kind = Answer["kind"];

const SECTIONS: { kind: Kind; title: string; id: string }[] = [
  { kind: "STUDENT", title: "Students' Answers", id: "wd-pazza-student-answers" },
  { kind: "INSTRUCTOR", title: "Instructors' Answers", id: "wd-pazza-instructor-answers" },
];

/** "Students' Answers" then "Instructors' Answers" for a question. */
export default function AnswerSections({
  post,
  onChange,
}: {
  post: PostDetail;
  onChange: () => Promise<void>;
}) {
  const { currentUser } = useAccountContext();
  const bump = usePazzaStore((s) => s.bump);
  const myKind: Kind = isInstructor(currentUser) ? "INSTRUCTOR" : "STUDENT";

  const changed = async () => {
    bump();
    await onChange();
  };

  return (
    <>
      {SECTIONS.map(({ kind, title, id }) => {
        const answers = post.answers.filter((a) => a.kind === kind);
        const canAnswer = !!currentUser && answers.length === 0 && myKind === kind;
        if (answers.length === 0 && !canAnswer) {
          return (
            <section key={kind} id={id} className="rounded border border-neutral-300 bg-white">
              <SectionHeader title={title} />
              <p className="px-4 py-3 text-sm text-neutral-500">No answers yet.</p>
            </section>
          );
        }
        return (
          <section key={kind} id={id} className="rounded border border-neutral-300 bg-white">
            <SectionHeader title={title} />
            <div className="divide-y divide-neutral-200">
              {answers.map((a) => (
                <AnswerItem key={a._id} answer={a} onChange={changed} />
              ))}
              {canAnswer && <AnswerComposer postId={post._id} onChange={changed} />}
            </div>
          </section>
        );
      })}
    </>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <h3 className="border-b border-neutral-200 bg-neutral-50 px-4 py-2 text-sm font-semibold text-neutral-800">
      {title}
    </h3>
  );
}

/** Server rules: only instructors manage instructor answers; author or instructor for student answers. */
function canModifyAnswer(user: { _id: string; role?: string } | null, answer: Answer) {
  if (!user) return false;
  if (answer.kind === "INSTRUCTOR") return isInstructor(user);
  return user._id === answer.author || isInstructor(user);
}

function AnswerItem({ answer, onChange }: { answer: Answer; onChange: () => Promise<void> }) {
  const { currentUser } = useAccountContext();
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(answer.content);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const canModify = canModifyAnswer(currentUser, answer);

  const startEdit = () => {
    setContent(answer.content);
    setError("");
    setEditing(true);
  };

  const save = async () => {
    if (isBlankHtml(content)) {
      setError("The answer cannot be empty.");
      return;
    }
    setSaving(true);
    try {
      await client.updateAnswer(answer._id, content);
      setEditing(false);
      setError("");
      await onChange();
    } catch (e) {
      setError(client.errorOf(e).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirm("Delete this answer?")) return;
    try {
      await client.deleteAnswer(answer._id);
      await onChange();
    } catch (e) {
      setError(client.errorOf(e).message);
    }
  };

  return (
    <div className="wd-pazza-answer px-4 py-3">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-neutral-600">
        <span className="font-semibold text-neutral-800">{answer.authorName}</span>
        <span>({roleLabel(answer.authorRole)})</span>
        <span>· {formatDateTime(answer.createdAt)}</span>
        {answer.aiAssisted && (
          <span
            className="rounded-full bg-purple-100 px-2 py-0.5 text-[11px] font-medium text-purple-700"
            title="This answer was drafted with AI and reviewed by its author"
          >
            ✨ AI-assisted
          </span>
        )}
      </div>
      {editing ? (
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-neutral-800">Edit answer</label>
          <RichTextEditor value={content} onChange={setContent} placeholder="Edit your answer" ariaLabel="Edit answer" />
          <AiDraftControls postId={answer.post} value={content} onDraft={setContent} />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded border border-neutral-300 bg-white px-3 py-1 text-sm text-neutral-700 hover:bg-neutral-100"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <>
          <HtmlView html={answer.content} className="text-neutral-800" />
          {canModify && (
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={startEdit}
                className="rounded bg-blue-600 px-3 py-0.5 text-xs text-white hover:bg-blue-700"
              >
                Edit
              </button>
              <ActionsMenu
                actions={[
                  { label: "Edit", onClick: startEdit },
                  { label: "Delete", onClick: remove, danger: true },
                ]}
              />
            </div>
          )}
        </>
      )}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

/** WYSIWYG editor to post the first answer of the current user's kind. */
function AnswerComposer({ postId, onChange }: { postId: string; onChange: () => Promise<void> }) {
  const [content, setContent] = useState("");
  const [fromAi, setFromAi] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (isBlankHtml(content)) {
      setError("Write an answer before submitting.");
      return;
    }
    setSaving(true);
    try {
      await client.createAnswer(postId, content, fromAi);
      setContent("");
      setFromAi(false);
      setError("");
      await onChange();
    } catch (e) {
      setError(client.errorOf(e).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div id="wd-pazza-answer-composer" className="space-y-2 px-4 py-3">
      <label htmlFor="wd-pazza-answer-editor" className="block text-sm font-medium text-neutral-700">
        Your answer
      </label>
      <RichTextEditor
        id="wd-pazza-answer-editor"
        value={content}
        onChange={(html) => {
          setContent(html);
          // Clearing the editor means the AI draft is gone.
          if (isBlankHtml(html)) setFromAi(false);
        }}
        placeholder="Click here to start typing your answer"
      />
      <AiDraftControls
        postId={postId}
        value={content}
        onDraft={(html) => {
          setContent(html);
          setFromAi(true);
        }}
      />
      <button
        type="button"
        id="wd-pazza-answer-submit"
        onClick={submit}
        disabled={saving}
        className="rounded bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {saving ? "Submitting…" : "Submit"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

/** "✨ Draft with AI" button: asks the server (Gemini) for a draft and loads it into the editor. */
function AiDraftControls({
  postId,
  value,
  onDraft,
}: {
  postId: string;
  value: string;
  onDraft: (html: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const draft = async () => {
    if (!isBlankHtml(value) && !confirm("Replace the text in the editor with an AI draft?")) return;
    setBusy(true);
    setError("");
    try {
      const html = await client.draftAnswerWithAi(postId);
      onDraft(html);
    } catch (e) {
      const status = (e as { response?: { status?: number } })?.response?.status;
      setError(
        status === 503 ? "AI is not configured on the server." : client.errorOf(e).message,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <button
        type="button"
        onClick={draft}
        disabled={busy}
        className="inline-flex items-center gap-1 rounded border border-purple-300 bg-purple-50 px-2 py-1 font-medium text-purple-700 hover:bg-purple-100 disabled:opacity-60"
      >
        {busy ? (
          <>
            <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-purple-300 border-t-purple-700" />
            Drafting…
          </>
        ) : (
          "✨ Draft with AI"
        )}
      </button>
      <span className="text-neutral-500">Review and edit the draft before posting.</span>
      {error && <span className="text-red-600">{error}</span>}
    </div>
  );
}
