"use client";
import { create } from "zustand";
import type { Folder, Member, PostSummary } from "./types";
import * as client from "./client";

type PazzaStore = {
  courseId: string;
  folders: Folder[];
  posts: PostSummary[];
  members: Member[];
  /** Folder _id used to filter the List of Posts, or null for all. */
  selectedFolder: string | null;
  search: string;
  showPostList: boolean;
  /** Bumped whenever answers/discussions change so Class at a Glance refetches. */
  version: number;

  load: (courseId: string) => Promise<void>;
  reloadPosts: () => Promise<void>;
  setFolders: (folders: Folder[]) => void;
  setSelectedFolder: (id: string | null) => void;
  setSearch: (q: string) => void;
  toggleShowPostList: () => void;
  upsertPost: (post: PostSummary) => void;
  removePost: (postId: string) => void;
  bump: () => void;
};

export const usePazzaStore = create<PazzaStore>((set, get) => ({
  courseId: "",
  folders: [],
  posts: [],
  members: [],
  selectedFolder: null,
  search: "",
  showPostList: true,
  version: 0,

  load: async (courseId) => {
    if (get().courseId !== courseId) {
      set({ courseId, folders: [], posts: [], members: [], selectedFolder: null, search: "" });
    }
    const [folders, posts, members] = await Promise.all([
      client.findFolders(courseId),
      client.findPosts(courseId),
      client.findMembers(courseId),
    ]);
    set({ folders, posts, members });
  },
  reloadPosts: async () => {
    const { courseId } = get();
    if (courseId) set({ posts: await client.findPosts(courseId) });
  },
  setFolders: (folders) => set({ folders }),
  setSelectedFolder: (selectedFolder) => set({ selectedFolder }),
  setSearch: (search) => set({ search }),
  toggleShowPostList: () => set((s) => ({ showPostList: !s.showPostList })),
  upsertPost: (post) =>
    set((s) => {
      const exists = s.posts.some((p) => p._id === post._id);
      const posts = exists
        ? s.posts.map((p) => (p._id === post._id ? { ...p, ...post } : p))
        : [post, ...s.posts];
      return { posts, version: s.version + 1 };
    }),
  removePost: (postId) =>
    set((s) => ({ posts: s.posts.filter((p) => p._id !== postId), version: s.version + 1 })),
  bump: () => set((s) => ({ version: s.version + 1 })),
}));

/** Posts after the folder filter and search box are applied (newest first). */
export function useVisiblePosts() {
  const posts = usePazzaStore((s) => s.posts);
  const selectedFolder = usePazzaStore((s) => s.selectedFolder);
  const search = usePazzaStore((s) => s.search.trim().toLowerCase());
  return posts.filter(
    (p) =>
      (!selectedFolder || p.folders.includes(selectedFolder)) &&
      (!search ||
        p.summary.toLowerCase().includes(search) ||
        p.details.replace(/<[^>]+>/g, " ").toLowerCase().includes(search)),
  );
}
