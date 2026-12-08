import axios, { AxiosError } from "axios";
import type {
  Answer,
  Discussion,
  Folder,
  Member,
  PostDetail,
  PostInput,
  PostSummary,
  SimilarPost,
  Stats,
} from "./types";

const api = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES = `${HTTP_SERVER}/api/courses`;
const PAZZA = `${HTTP_SERVER}/api/pazza`;

/** Server error message (or field errors) from an axios error. */
export function errorOf(e: unknown): { message: string; errors?: Record<string, string> } {
  const data = (e as AxiosError<{ message?: string; errors?: Record<string, string> }>)
    ?.response?.data;
  return {
    message: data?.message || (e as Error)?.message || "Something went wrong",
    errors: data?.errors,
  };
}

// ---------- members ----------
export const findMembers = async (cid: string): Promise<Member[]> =>
  (await api.get(`${COURSES}/${cid}/pazza/users`)).data;

// ---------- folders ----------
export type PazzaPrefs = {
  selectedFolder: string | null;
  showPostList: boolean;
  collapsedGroups: string[];
};
export const findPrefs = async (cid: string): Promise<PazzaPrefs> =>
  (await api.get(`${COURSES}/${cid}/pazza/prefs`)).data;
export const updatePrefs = async (cid: string, prefs: Partial<PazzaPrefs>): Promise<PazzaPrefs> =>
  (await api.put(`${COURSES}/${cid}/pazza/prefs`, prefs)).data;

export const findFolders = async (cid: string): Promise<Folder[]> =>
  (await api.get(`${COURSES}/${cid}/pazza/folders`)).data;
export const createFolder = async (cid: string, name: string): Promise<Folder> =>
  (await api.post(`${COURSES}/${cid}/pazza/folders`, { name })).data;
export const renameFolder = async (folderId: string, name: string): Promise<Folder> =>
  (await api.put(`${PAZZA}/folders/${folderId}`, { name })).data;
/** Returns the remaining folders. */
export const deleteFolders = async (cid: string, ids: string[]): Promise<Folder[]> =>
  (await api.post(`${COURSES}/${cid}/pazza/folders/delete`, { ids })).data;

// ---------- posts ----------
export const findPosts = async (cid: string): Promise<PostSummary[]> =>
  (await api.get(`${COURSES}/${cid}/pazza/posts`)).data;
export const createPost = async (cid: string, post: PostInput): Promise<PostSummary> =>
  (await api.post(`${COURSES}/${cid}/pazza/posts`, post)).data;
/** Also marks the post as viewed by the current user. */
export const findPost = async (pid: string): Promise<PostDetail> =>
  (await api.get(`${PAZZA}/posts/${pid}`)).data;
export const updatePost = async (pid: string, post: Partial<PostInput>): Promise<PostSummary> =>
  (await api.put(`${PAZZA}/posts/${pid}`, post)).data;
export const deletePost = async (pid: string) => api.delete(`${PAZZA}/posts/${pid}`);

// ---------- answers ----------
export const createAnswer = async (
  pid: string,
  content: string,
  aiAssisted = false,
): Promise<Answer> => (await api.post(`${PAZZA}/posts/${pid}/answers`, { content, aiAssisted })).data;
export const updateAnswer = async (aid: string, content: string): Promise<Answer> =>
  (await api.put(`${PAZZA}/answers/${aid}`, { content })).data;
export const deleteAnswer = async (aid: string) => api.delete(`${PAZZA}/answers/${aid}`);

// ---------- follow-up discussions & replies ----------
export const createDiscussion = async (
  pid: string,
  text: string,
  parent: string | null = null,
): Promise<Discussion> => (await api.post(`${PAZZA}/posts/${pid}/discussions`, { text, parent })).data;
export const updateDiscussion = async (
  did: string,
  updates: { text?: string; resolved?: boolean },
): Promise<Discussion> => (await api.put(`${PAZZA}/discussions/${did}`, updates)).data;
/** Deletes the discussion/reply and all nested replies under it. */
export const deleteDiscussion = async (did: string) => api.delete(`${PAZZA}/discussions/${did}`);

// ---------- class at a glance ----------
export const findStats = async (cid: string): Promise<Stats> =>
  (await api.get(`${COURSES}/${cid}/pazza/stats`)).data;

// ---------- AI (Gemini, server side) ----------
/** Returns simple HTML to load into the answer editor. 503 if no API key on server. */
export const draftAnswerWithAi = async (pid: string): Promise<string> =>
  (await api.post(`${PAZZA}/posts/${pid}/ai/draft-answer`)).data.html;
export const findSimilarPosts = async (
  cid: string,
  summary: string,
  details: string,
): Promise<SimilarPost[]> =>
  (await api.post(`${COURSES}/${cid}/pazza/ai/similar`, { summary, details })).data;
