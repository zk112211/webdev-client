"use client";
import { FormEvent, useState } from "react";
import * as client from "../client";
import { usePazzaStore } from "../store";

const btn = "rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm hover:bg-neutral-100";
const primaryBtn =
  "rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";
const dangerBtn =
  "rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50";
const input = "rounded border border-neutral-300 px-2 py-1.5 text-sm";

/** Manage Folders Screen: add, rename and delete the course's Pazza folders. */
export default function ManageFolders({ courseId }: { courseId: string }) {
  const folders = usePazzaStore((s) => s.folders);
  const setFolders = usePazzaStore((s) => s.setFolders);
  const reloadPosts = usePazzaStore((s) => s.reloadPosts);

  const [newName, setNewName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  /** Returns an error message, or "" when the name is valid. */
  const validate = (name: string, exceptId?: string) => {
    if (!name) return "Folder name is required.";
    const lower = name.toLowerCase();
    if (folders.some((f) => f._id !== exceptId && f.name.toLowerCase() === lower))
      return `A folder named "${name}" already exists.`;
    return "";
  };

  const addFolder = async (e: FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    const msg = validate(name);
    if (msg) return setError(msg);
    setBusy(true);
    try {
      const created = await client.createFolder(courseId, name);
      setFolders([...usePazzaStore.getState().folders, created]);
      setNewName("");
      setError("");
    } catch (err) {
      setError(client.errorOf(err).message);
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (id: string, name: string) => {
    setEditingId(id);
    setEditName(name);
    setError("");
  };
  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
  };

  const saveEdit = async (id: string) => {
    const name = editName.trim();
    const original = folders.find((f) => f._id === id);
    if (original && original.name === name) return cancelEdit();
    const msg = validate(name, id);
    if (msg) return setError(msg);
    setBusy(true);
    try {
      const updated = await client.renameFolder(id, name);
      setFolders(
        usePazzaStore.getState().folders.map((f) => (f._id === id ? { ...f, ...updated } : f)),
      );
      cancelEdit();
      setError("");
    } catch (err) {
      setError(client.errorOf(err).message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const deleteSelected = async () => {
    const ids = selected.filter((id) => folders.some((f) => f._id === id));
    if (ids.length === 0) return;
    const names = folders.filter((f) => ids.includes(f._id)).map((f) => f.name);
    if (!confirm(`Delete ${ids.length} folder(s): ${names.join(", ")}?`)) return;
    setBusy(true);
    try {
      const remaining = await client.deleteFolders(courseId, ids);
      setFolders(remaining);
      setSelected([]);
      if (editingId && ids.includes(editingId)) cancelEdit();
      setError("");
      await reloadPosts();
    } catch (err) {
      setError(client.errorOf(err).message);
    } finally {
      setBusy(false);
    }
  };

  const selectedCount = selected.filter((id) => folders.some((f) => f._id === id)).length;

  return (
    <section id="wd-pazza-manage-folders" className="max-w-2xl">
      <h2 className="mb-1 text-xl font-semibold">Configure Class Folders</h2>
      <p className="mb-4 text-sm text-neutral-600">
        Folders help organize posts. Every post must be in at least one folder.
      </p>

      <form onSubmit={addFolder} className="mb-4">
        <label htmlFor="wd-pazza-new-folder" className="mb-1 block text-sm font-medium">
          Create new folders
        </label>
        <div className="flex flex-wrap gap-2">
          <input
            id="wd-pazza-new-folder"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Add one folder at a time"
            className={`${input} min-w-0 flex-1`}
          />
          <button
            id="wd-pazza-add-folder"
            type="submit"
            disabled={busy || !newName.trim()}
            className={primaryBtn}
          >
            Add Folder
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium">Manage folders</h3>
        <button
          id="wd-pazza-delete-folders"
          type="button"
          onClick={deleteSelected}
          disabled={busy || selectedCount === 0}
          className={dangerBtn}
        >
          Delete selected folders
        </button>
      </div>

      <ul id="wd-pazza-folder-list" className="divide-y divide-neutral-200 rounded border border-neutral-300">
        {folders.length === 0 && (
          <li className="px-3 py-2 text-sm text-neutral-500">No folders yet.</li>
        )}
        {folders.map((f) => {
          const editing = editingId === f._id;
          const checkboxId = `wd-pazza-folder-check-${f._id}`;
          return (
            <li key={f._id} className="flex items-center gap-3 px-3 py-2">
              <input
                id={checkboxId}
                type="checkbox"
                checked={selected.includes(f._id)}
                onChange={() => toggle(f._id)}
                aria-label={`Select folder ${f.name}`}
              />
              {editing ? (
                <>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit(f._id);
                      if (e.key === "Escape") cancelEdit();
                    }}
                    aria-label={`New name for folder ${f.name}`}
                    placeholder="Folder name"
                    autoFocus
                    className={`${input} min-w-0 flex-1`}
                  />
                  <button
                    type="button"
                    onClick={() => saveEdit(f._id)}
                    disabled={busy}
                    className={primaryBtn}
                  >
                    Save
                  </button>
                  <button type="button" onClick={cancelEdit} className={btn}>
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <label htmlFor={checkboxId} className="flex-1 text-sm">
                    {f.name}
                  </label>
                  <button
                    type="button"
                    onClick={() => startEdit(f._id, f.name)}
                    className={btn}
                  >
                    Edit
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
