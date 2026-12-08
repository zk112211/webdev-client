"use client";
import dynamic from "next/dynamic";
import DOMPurify from "dompurify";
import { useMemo } from "react";
import "react-quill-new/dist/quill.snow.css";

// Quill touches `document`, so it must only load in the browser.
const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => <div className="h-40 rounded border border-neutral-300 bg-neutral-50" />,
});

const MODULES = {
  toolbar: [
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["blockquote", "code-block", "link"],
    ["clean"],
  ],
};

/** Rich text (WYSIWYG) editor. `value` / `onChange` are HTML strings. */
export function RichTextEditor({
  id,
  value,
  onChange,
  placeholder,
  minHeight = 160,
  ariaLabel,
}: {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}) {
  return (
    <div
      id={id}
      role="group"
      aria-label={ariaLabel ?? placeholder}
      className="wd-rte bg-white" style={{ ["--rte-min-h" as string]: `${minHeight}px` }}>
      <ReactQuill theme="snow" value={value} onChange={onChange} modules={MODULES} placeholder={placeholder} />
      <style>{`.wd-rte .ql-editor{min-height:var(--rte-min-h)}`}</style>
    </div>
  );
}

/** Renders stored (user-authored) HTML safely. */
export function HtmlView({ html, className = "" }: { html: string; className?: string }) {
  const clean = useMemo(
    () => (typeof window === "undefined" ? "" : DOMPurify.sanitize(html)),
    [html],
  );
  return (
    <div
      className={`wd-html-view ql-editor !p-0 ${className}`}
      dangerouslySetInnerHTML={{ __html: clean }}
    />
  );
}
