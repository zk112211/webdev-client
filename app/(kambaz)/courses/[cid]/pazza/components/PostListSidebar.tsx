"use client";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { usePazzaStore, useVisiblePosts } from "../store";
import { formatListTime, groupByDate, htmlToText, isInstructor, roleLabel } from "../utils";

/** List of Posts Sidebar: toggle, New Post, search, posts grouped by date. */
export default function PostListSidebar() {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const base = `/courses/${courseId}/pazza`;
  const pathname = usePathname() ?? "";
  const currentPostId = pathname.match(/\/post\/([^/]+)/)?.[1] ?? null;

  const showPostList = usePazzaStore((s) => s.showPostList);
  const toggleShowPostList = usePazzaStore((s) => s.toggleShowPostList);
  const search = usePazzaStore((s) => s.search);
  const setSearch = usePazzaStore((s) => s.setSearch);
  const posts = useVisiblePosts();
  const collapsedGroups = usePazzaStore((s) => s.collapsedGroups);
  const toggleGroup = usePazzaStore((s) => s.toggleGroup);

  const toggleButton = (
    <button
      type="button"
      id="wd-pazza-toggle-post-list"
      onClick={toggleShowPostList}
      title={showPostList ? "Hide list of posts" : "Show list of posts"}
      aria-label={showPostList ? "Hide list of posts" : "Show list of posts"}
      className="rounded px-1.5 py-0.5 text-sm text-neutral-600 hover:bg-neutral-200"
    >
      {showPostList ? "◀" : "▶"}
    </button>
  );

  if (!showPostList) {
    return (
      <aside
        id="wd-pazza-post-list"
        className="flex w-8 shrink-0 flex-col items-center border-r border-neutral-300 bg-neutral-100 pt-2"
      >
        {toggleButton}
      </aside>
    );
  }

  const groups = groupByDate(posts);

  return (
    <aside
      id="wd-pazza-post-list"
      className="flex w-[300px] shrink-0 flex-col border-r border-neutral-300 bg-neutral-100"
    >
      <div className="shrink-0 space-y-2 border-b border-neutral-300 p-2">
        <div className="flex items-center gap-2">
          {toggleButton}
          <Link
            href={`${base}/new`}
            id="wd-pazza-new-post"
            className="rounded bg-red-600 px-3 py-1 text-sm font-semibold text-white hover:bg-red-700"
          >
            New Post
          </Link>
        </div>
        <input
          id="wd-pazza-search"
          type="search"
          aria-label="Search posts"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search posts..."
          className="w-full rounded border border-neutral-300 bg-white px-2 py-1 text-sm focus:border-red-500 focus:outline-none"
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {groups.length === 0 && (
          <div className="p-4 text-center text-sm text-neutral-500">
            {search.trim() ? "No posts match your search." : "No posts yet."}
          </div>
        )}
        {groups.map((g) => {
          // never hide the selected post (e.g. one just created)
          const isCollapsed =
            collapsedGroups.includes(g.label) &&
            !g.items.some((p) => p._id === currentPostId);
          return (
            <section key={g.label}>
              <button
                type="button"
                onClick={() => toggleGroup(g.label)}
                className="flex w-full items-center gap-1 border-b border-neutral-300 bg-neutral-200 px-2 py-1 text-left text-xs font-semibold uppercase text-neutral-700 hover:bg-neutral-300"
                aria-expanded={!isCollapsed}
              >
                <span className="w-3">{isCollapsed ? "▸" : "▾"}</span>
                {g.label}
                <span className="ml-auto font-normal text-neutral-500">{g.items.length}</span>
              </button>
              {!isCollapsed &&
                g.items.map((p) => {
                  const active = p._id === currentPostId;
                  return (
                    <Link
                      key={p._id}
                      href={`${base}/post/${p._id}`}
                      id={`wd-pazza-post-item-${p._id}`}
                      className={`block border-b border-l-4 border-b-neutral-200 px-2 py-2 ${
                        active
                          ? "border-l-red-600 bg-red-50"
                          : "border-l-transparent bg-white hover:bg-neutral-50"
                      }`}
                    >
                      <div className="flex items-start gap-1">
                        {p.unread && (
                          <span
                            className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-600"
                            title="Unread"
                          />
                        )}
                        <span className="line-clamp-2 flex-1 text-sm font-bold text-neutral-900">
                          {p.summary}
                        </span>
                        <span className="shrink-0 text-xs text-neutral-500">
                          {formatListTime(p.createdAt)}
                        </span>
                      </div>
                      <span
                        className={`mt-0.5 inline-block rounded px-1 text-[10px] font-semibold uppercase ${
                          isInstructor({ role: p.authorRole })
                            ? "bg-amber-100 text-amber-800"
                            : "bg-neutral-200 text-neutral-700"
                        }`}
                      >
                        {roleLabel(p.authorRole)}
                      </span>
                      <p className="mt-0.5 line-clamp-3 whitespace-pre-line text-xs text-neutral-600">
                        {htmlToText(p.details)}
                      </p>
                    </Link>
                  );
                })}
            </section>
          );
        })}
      </div>
    </aside>
  );
}
