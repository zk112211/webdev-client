import Link from "next/link";

// Final project team information (required by the project deliverables).
const TEAM = [{ name: "Kai Zhu", section: "CS5610" }];

const REPOS = [
  {
    id: "wd-team-client-repo",
    label: "Front end (Next.js)",
    href: "https://github.com/zk112211/webdev-client",
  },
  {
    id: "wd-team-server-repo",
    label: "Server (Node.js / Express)",
    href: "https://github.com/zk112211/webdev-server",
  },
];

export default function Team() {
  return (
    <div id="wd-team" className="max-w-xl">
      <h1 className="mb-1 text-2xl font-semibold">Kambaz Pazza</h1>
      <p className="mb-6 text-neutral-600">
        CS5610 Web Development final project: a Piazza-style Q&amp;A forum for
        Kambaz courses, with AI answer drafts and duplicate-question checks.
      </p>

      <h2 className="mb-2 text-lg font-semibold">Team</h2>
      <ul className="mb-6 list-disc pl-5">
        {TEAM.map((m) => (
          <li key={m.name} className="wd-team-member">
            {m.name}, Section {m.section}
          </li>
        ))}
      </ul>

      <h2 className="mb-2 text-lg font-semibold">GitHub repositories</h2>
      <ul className="mb-6 list-disc pl-5">
        {REPOS.map((r) => (
          <li key={r.id}>
            {r.label}:{" "}
            <a
              id={r.id}
              href={r.href}
              target="_blank"
              rel="noreferrer"
              className="text-blue-600"
            >
              {r.href.replace("https://", "")}
            </a>
          </li>
        ))}
      </ul>

      <Link href="/account/signin" className="text-blue-600">
        Go to Kambaz
      </Link>
    </div>
  );
}
