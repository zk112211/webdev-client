"use client";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import PostEditor from "../../components/PostEditor";
import * as client from "../../client";
import { usePazzaStore } from "../../store";
import { emptyPostInput, type PostInput } from "../../types";

/** New Post Screen. */
export default function NewPostPage() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const router = useRouter();
  const upsertPost = usePazzaStore((s) => s.upsertPost);
  const selectedFolder = usePazzaStore((s) => s.selectedFolder);
  const setSearch = usePazzaStore((s) => s.setSearch);
  const base = `/courses/${courseId}/pazza`;

  // Snapshot the initial value once so later folder-filter changes don't reset the form.
  const [initial] = useState<PostInput>(() => ({
    ...emptyPostInput,
    folders: selectedFolder ? [selectedFolder] : [],
  }));

  const handleSubmit = async (input: PostInput) => {
    const created = await client.createPost(courseId, input);
    upsertPost(created);
    // make sure the new post is visible (and highlighted) in the list
    setSearch("");
    router.push(`${base}/post/${created._id}`);
  };

  return (
    <div id="wd-pazza-new-post">
      <h2 className="mb-4 text-lg font-semibold text-neutral-900">New Post</h2>
      <PostEditor
        initial={initial}
        mode="create"
        onSubmit={handleSubmit}
        onCancel={() => router.push(base)}
      />
    </div>
  );
}
