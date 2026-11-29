"use client";
import { usePazzaStore } from "../store";

/** Folder Filters bar: "All" plus one button per folder; single select. */
export default function FolderFilters() {
  const folders = usePazzaStore((s) => s.folders);
  const selectedFolder = usePazzaStore((s) => s.selectedFolder);
  const setSelectedFolder = usePazzaStore((s) => s.setSelectedFolder);

  const btnClass = (active: boolean) =>
    `shrink-0 whitespace-nowrap rounded px-2 py-1 text-sm ${
      active
        ? "bg-red-600 font-semibold text-white"
        : "text-neutral-700 hover:bg-neutral-200"
    }`;

  return (
    <div
      id="wd-pazza-folder-filters"
      className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-neutral-300 bg-white px-3 py-1.5"
    >
      <button
        type="button"
        id="wd-pazza-folder-all"
        className={btnClass(selectedFolder === null)}
        onClick={() => setSelectedFolder(null)}
      >
        All
      </button>
      {folders.map((f) => (
        <button
          key={f._id}
          type="button"
          id={`wd-pazza-folder-${f._id}`}
          className={btnClass(selectedFolder === f._id)}
          onClick={() => setSelectedFolder(selectedFolder === f._id ? null : f._id)}
        >
          {f.name}
        </button>
      ))}
    </div>
  );
}
