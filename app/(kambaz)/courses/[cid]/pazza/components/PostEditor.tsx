"use client";
import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useAccountContext } from "../../../../account/AccountContext";
import * as client from "../client";
import { usePazzaStore } from "../store";
import type { PostInput, PostType, SimilarPost } from "../types";
import { htmlToText, isBlankHtml, isInstructor } from "../utils";
import { RichTextEditor } from "./RichText";

const SUMMARY_MAX = 100;
const SIMILAR_MIN_CHARS = 8;
const SIMILAR_DEBOUNCE_MS = 900;

type FieldErrors = Partial<Record<"summary" | "details" | "folders" | "visibleTo", string>>;

type Props = {
  initial: PostInput;
  mode: "create" | "edit";
  /** Id of the post being edited; excluded from duplicate suggestions. */
  postId?: string;
  onSubmit: (input: PostInput) => Promise<void>;
  onCancel: () => void;
};

function validate(input: PostInput): FieldErrors {
  const errors: FieldErrors = {};
  if (!input.summary.trim()) errors.summary = "Summary is required.";
  else if (input.summary.length > SUMMARY_MAX)
    errors.summary = `Summary must be at most ${SUMMARY_MAX} characters.`;
  if (isBlankHtml(input.details)) errors.details = "Details are required.";
  if (input.folders.length === 0) errors.folders = "Select at least one folder.";
  if (
    input.visibility === "SELECTED" &&
    !input.visibleToInstructors &&
    input.visibleTo.length === 0
  )
    errors.visibleTo = "Select at least one person who can see this post.";
  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-red-600">
      {message}
    </p>
  );
}

export default function PostEditor({ initial, mode, postId, onSubmit, onCancel }: Props) {
  const { currentUser } = useAccountContext();
  const courseId = usePazzaStore((s) => s.courseId);
  const folders = usePazzaStore((s) => s.folders);
  const members = usePazzaStore((s) => s.members);
  const base = `/courses/${courseId}/pazza`;

  const [input, setInput] = useState<PostInput>(initial);
  // server-side field errors; cleared as soon as the user edits anything
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [memberQuery, setMemberQuery] = useState("");

  const set = <K extends keyof PostInput>(key: K, value: PostInput[K]) => {
    setServerErrors({});
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  // After the first submit attempt, re-validate live so messages clear as fields get fixed.
  const shownErrors: FieldErrors = {
    ...serverErrors,
    ...(submitted ? validate(input) : {}),
  };

  // ---------- AI duplicate check ----------
  const [similar, setSimilar] = useState<SimilarPost[]>([]);
  const [checking, setChecking] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [aiDisabled, setAiDisabled] = useState(false);
  const requestId = useRef(0);
  const similarKey = useRef("");

  const summaryTrim = input.summary.trim();
  const detailsText = useMemo(() => htmlToText(input.details), [input.details]);
  const similarEnabled = mode === "create" && !aiDisabled && !!courseId;

  useEffect(() => {
    const id = ++requestId.current;
    if (!similarEnabled || summaryTrim.length < SIMILAR_MIN_CHARS) return;
    const timer = setTimeout(async () => {
      setChecking(true);
      try {
        const found = await client.findSimilarPosts(courseId, summaryTrim, detailsText);
        if (id !== requestId.current) return; // stale
        const next = found.filter((p) => p._id !== postId);
        // Keep a dismissal sticky unless the suggestions actually change.
        const key = next.map((p) => p._id).join(",");
        if (key !== similarKey.current) setDismissed(false);
        similarKey.current = key;
        setSimilar(next);
      } catch (e) {
        if (id !== requestId.current) return;
        const status = (e as { response?: { status?: number } })?.response?.status;
        if (status === 503) setAiDisabled(true);
        similarKey.current = "";
        setSimilar([]);
      } finally {
        if (id === requestId.current) setChecking(false);
      }
    }, SIMILAR_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [similarEnabled, courseId, summaryTrim, detailsText, postId]);

  const longEnough = summaryTrim.length >= SIMILAR_MIN_CHARS;
  const showChecking = similarEnabled && longEnough && checking;
  const showSimilar =
    similarEnabled && longEnough && !dismissed && similar.length > 0;

  // ---------- Post To ----------
  const otherMembers = useMemo(
    () =>
      members
        .filter((m) => m._id !== currentUser?._id)
        .sort(
          (a, b) =>
            // instructors first, then everyone else, each alphabetically
            Number(isInstructor(b)) - Number(isInstructor(a)) ||
            a.name.localeCompare(b.name),
        ),
    [members, currentUser?._id],
  );
  const filteredMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    return q ? otherMembers.filter((m) => m.name.toLowerCase().includes(q)) : otherMembers;
  }, [otherMembers, memberQuery]);

  const toggleMember = (id: string) =>
    set(
      "visibleTo",
      input.visibleTo.includes(id)
        ? input.visibleTo.filter((x) => x !== id)
        : [...input.visibleTo, id],
    );
  const toggleFolder = (id: string) =>
    set(
      "folders",
      input.folders.includes(id) ? input.folders.filter((x) => x !== id) : [...input.folders, id],
    );

  // ---------- submit ----------
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setFormError("");
    const found = validate(input);
    if (Object.keys(found).length > 0) return;
    const payload: PostInput = {
      ...input,
      summary: input.summary.trim(),
      visibleTo: input.visibility === "SELECTED" ? input.visibleTo : [],
      visibleToInstructors: input.visibility === "SELECTED" ? input.visibleToInstructors : false,
    };
    setSaving(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      const { message, errors: fieldErrors } = errorOfSafe(err);
      setServerErrors(fieldErrors ?? {});
      setFormError(message);
      setSaving(false);
    }
  };

  const typeLabel = input.type === "NOTE" ? "Note" : "Question";
  const submitText = mode === "edit" ? "Save Changes" : `Post My ${typeLabel}`;
  const tabClass = (active: boolean) =>
    `px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
      active
        ? "border-red-600 text-red-700"
        : "border-transparent text-neutral-600 hover:text-neutral-900"
    }`;
  const sectionLabel = "@xl:w-36 shrink-0 pt-1 text-sm font-semibold text-neutral-800";

  return (
    <form id="wd-pazza-post-editor" onSubmit={handleSubmit} noValidate className="@container max-w-4xl">
      {formError && (
        <div
          id="wd-pazza-post-form-error"
          role="alert"
          className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      {/* Post Type */}
      <div className="mb-4 flex min-w-0 flex-col gap-2 @xl:flex-row">
        <span id="wd-pazza-post-type-label" className={sectionLabel}>
          Post Type*
        </span>
        <div role="tablist" aria-labelledby="wd-pazza-post-type-label" className="flex border-b border-neutral-300">
          {(["QUESTION", "NOTE"] as PostType[]).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              id={`wd-pazza-post-type-${t.toLowerCase()}`}
              aria-selected={input.type === t}
              onClick={() => set("type", t)}
              className={tabClass(input.type === t)}
            >
              {t === "QUESTION" ? "Question" : "Note"}
            </button>
          ))}
          <button
            type="button"
            role="tab"
            id="wd-pazza-post-type-poll"
            aria-selected={false}
            disabled
            title="Not available"
            className="cursor-not-allowed border-b-2 border-transparent px-4 py-2 text-sm text-neutral-400"
          >
            Poll/In-Class Response
          </button>
        </div>
      </div>

      {/* Post To */}
      <fieldset className="m-0 border-0 p-0 mb-4 flex min-w-0 flex-col gap-2 @xl:flex-row">
        <legend className="sr-only">Post To</legend>
        <span className={sectionLabel} aria-hidden>
          Post To*
        </span>
        <div className="flex-1">
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-1.5">
              <input
                type="radio"
                id="wd-pazza-post-to-all"
                name="wd-pazza-post-to"
                checked={input.visibility === "ALL"}
                onChange={() => set("visibility", "ALL")}
                className="accent-red-600"
              />
              Entire Class
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="radio"
                id="wd-pazza-post-to-selected"
                name="wd-pazza-post-to"
                checked={input.visibility === "SELECTED"}
                onChange={() => set("visibility", "SELECTED")}
                className="accent-red-600"
              />
              Individual Students / Instructors
            </label>
          </div>
          {input.visibility === "SELECTED" && (
            <div
              id="wd-pazza-post-to-users"
              className="mt-2 rounded border border-neutral-300 bg-white p-2"
            >
              <label htmlFor="wd-pazza-post-to-search" className="sr-only">
                Search people
              </label>
              <input
                id="wd-pazza-post-to-search"
                type="search"
                value={memberQuery}
                onChange={(e) => setMemberQuery(e.target.value)}
                placeholder="Search students and instructors…"
                className="mb-2 w-full rounded border border-neutral-300 px-2 py-1 text-sm"
              />
              <div className="max-h-48 overflow-y-auto text-sm">
                <label className="flex items-center gap-2 border-b border-neutral-100 px-1 py-1 font-semibold">
                  <input
                    type="checkbox"
                    id="wd-pazza-post-to-instructors"
                    checked={input.visibleToInstructors}
                    onChange={(e) => set("visibleToInstructors", e.target.checked)}
                    className="accent-red-600"
                  />
                  Instructors
                </label>
                {filteredMembers.map((m) => (
                  <label key={m._id} className="flex items-center gap-2 px-1 py-1 hover:bg-neutral-50">
                    <input
                      type="checkbox"
                      checked={input.visibleTo.includes(m._id)}
                      onChange={() => toggleMember(m._id)}
                      className="accent-red-600"
                    />
                    <span>{m.name}</span>
                    <span className="text-xs text-neutral-500">
                      {isInstructor(m) ? "Instructor" : "Student"}
                    </span>
                  </label>
                ))}
                {filteredMembers.length === 0 && (
                  <p className="px-1 py-1 text-neutral-500">No matching people.</p>
                )}
              </div>
              <p className="mt-1 text-xs text-neutral-500">
                {input.visibleTo.length + (input.visibleToInstructors ? 1 : 0)} selected
              </p>
            </div>
          )}
          <FieldError id="wd-pazza-post-to-error" message={shownErrors.visibleTo} />
        </div>
      </fieldset>

      {/* Select Folders */}
      <fieldset className="m-0 border-0 p-0 mb-4 flex min-w-0 flex-col gap-2 @xl:flex-row">
        <legend className="sr-only">Select Folders</legend>
        <span className={sectionLabel} aria-hidden>
          Select Folder(s)*
        </span>
        <div className="flex-1">
          <div id="wd-pazza-post-folders" className="flex flex-wrap gap-2">
            {folders.map((f) => {
              const checked = input.folders.includes(f._id);
              return (
                <label
                  key={f._id}
                  className={`cursor-pointer rounded border px-2 py-0.5 text-sm ${
                    checked
                      ? "border-red-600 bg-red-50 text-red-700"
                      : "border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-100"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFolder(f._id)}
                    className="sr-only"
                  />
                  {f.name}
                </label>
              );
            })}
            {folders.length === 0 && (
              <span className="text-sm text-neutral-500">No folders yet.</span>
            )}
          </div>
          {isInstructor(currentUser) ? (
            <Link
              id="wd-pazza-manage-folders-link"
              href={`${base}/manage`}
              className="mt-1 inline-block text-sm text-blue-700 hover:underline"
            >
              Manage and reorder folders
            </Link>
          ) : (
            <span
              id="wd-pazza-manage-folders-link"
              title="Only instructors can manage folders"
              className="mt-1 inline-block cursor-not-allowed text-sm text-neutral-400"
            >
              Manage and reorder folders (instructors only)
            </span>
          )}
          <FieldError id="wd-pazza-post-folders-error" message={shownErrors.folders} />
        </div>
      </fieldset>

      {/* Summary */}
      <div className="mb-4 flex min-w-0 flex-col gap-2 @xl:flex-row">
        <label htmlFor="wd-pazza-post-summary" className={sectionLabel}>
          Summary*
        </label>
        <div className="flex-1">
          <input
            id="wd-pazza-post-summary"
            type="text"
            value={input.summary}
            maxLength={SUMMARY_MAX}
            onChange={(e) => set("summary", e.target.value)}
            placeholder="Enter a one line summary, 100 characters or less"
            aria-invalid={!!shownErrors.summary}
            aria-describedby="wd-pazza-post-summary-count"
            className={`w-full rounded border px-3 py-2 ${
              shownErrors.summary ? "border-red-500" : "border-neutral-300"
            }`}
          />
          <div className="mt-1 flex justify-between text-xs text-neutral-500">
            <span>{showChecking ? "Checking for similar posts…" : ""}</span>
            <span id="wd-pazza-post-summary-count">
              {input.summary.length}/{SUMMARY_MAX}
            </span>
          </div>
          <FieldError id="wd-pazza-post-summary-error" message={shownErrors.summary} />

          {showSimilar && (
            <div
              id="wd-pazza-similar-posts"
              className="mt-2 rounded border border-amber-300 bg-amber-50 p-3 text-sm"
            >
              <div className="mb-1 flex items-start justify-between">
                <span className="font-semibold text-amber-900">
                  ✨ Similar posts already exist
                </span>
                <button
                  type="button"
                  aria-label="Dismiss similar posts"
                  onClick={() => setDismissed(true)}
                  className="px-1 leading-none text-amber-900 hover:text-black"
                >
                  ×
                </button>
              </div>
              <p className="mb-2 text-xs text-amber-800">
                Your question may already be answered. Links open in a new tab.
              </p>
              <ul className="space-y-1">
                {similar.map((p) => (
                  <li key={p._id}>
                    <a
                      href={`${base}/post/${p._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-blue-700 hover:underline"
                    >
                      {p.summary}
                    </a>
                    {p.reason && <span className="text-neutral-600"> — {p.reason}</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="mb-4 flex min-w-0 flex-col gap-2 @xl:flex-row">
        <label htmlFor="wd-pazza-post-details" className={sectionLabel}>
          Details*
        </label>
        <div className="min-w-0 flex-1">
          <div className={shownErrors.details ? "rounded ring-1 ring-red-500" : ""}>
            <RichTextEditor
              id="wd-pazza-post-details"
              value={input.details}
              onChange={(html) => set("details", html)}
              placeholder={`Describe your ${typeLabel.toLowerCase()} in detail…`}
            />
          </div>
          <FieldError id="wd-pazza-post-details-error" message={shownErrors.details} />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 @xl:ml-38">
        <button
          id="wd-pazza-post-submit"
          type="submit"
          disabled={saving}
          className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving…" : submitText}
        </button>
        <button
          id="wd-pazza-post-cancel"
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-800 hover:bg-neutral-100 disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function errorOfSafe(e: unknown): { message: string; errors?: FieldErrors } {
  const { message, errors } = client.errorOf(e);
  return { message, errors: errors as FieldErrors | undefined };
}
