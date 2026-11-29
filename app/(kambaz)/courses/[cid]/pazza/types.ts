export type Role = "STUDENT" | "TA" | "FACULTY" | "ADMIN" | string;

export type Folder = { _id: string; course: string; name: string; order: number };

export type Member = { _id: string; name: string; role: Role };

type Authored = {
  author: string;
  authorName: string;
  authorRole: Role;
  createdAt: string;
  updatedAt: string;
};

export type PostType = "QUESTION" | "NOTE";
export type Visibility = "ALL" | "SELECTED";

/** Fields the author fills in on the New Post / Edit Post screen. */
export type PostInput = {
  type: PostType;
  summary: string;
  details: string; // HTML from the rich text editor
  folders: string[]; // folder _ids
  visibility: Visibility;
  visibleTo: string[]; // user _ids
  visibleToInstructors: boolean;
};

/** A post as returned by GET /api/courses/:cid/pazza/posts (list view). */
export type PostSummary = PostInput &
  Authored & {
    _id: string;
    course: string;
    viewCount: number;
    unread: boolean;
    hasStudentAnswer: boolean;
    hasInstructorAnswer: boolean;
  };

export type Answer = Authored & {
  _id: string;
  post: string;
  course: string;
  kind: "STUDENT" | "INSTRUCTOR";
  content: string; // HTML
  aiAssisted: boolean;
};

/** Follow-up discussion (parent = null) or a reply (parent = discussion/reply id). */
export type Discussion = Authored & {
  _id: string;
  post: string;
  course: string;
  parent: string | null;
  text: string;
  resolved: boolean;
};

/** A post as returned by GET /api/pazza/posts/:pid (detail view). */
export type PostDetail = PostSummary & {
  answers: Answer[];
  discussions: Discussion[];
};

export type Stats = {
  unread: number;
  unanswered: number;
  total: number;
  instructorResponses: number;
  studentResponses: number;
  studentsEnrolled: number;
};

export type SimilarPost = { _id: string; summary: string; reason: string };

export const emptyPostInput: PostInput = {
  type: "QUESTION",
  summary: "",
  details: "",
  folders: [],
  visibility: "ALL",
  visibleTo: [],
  visibleToInstructors: false,
};
