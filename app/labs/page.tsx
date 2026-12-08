import Link from "next/link";

export default function Labs() {
  return (
    <div id="wd-labs">
      <h1>Labs</h1>
      <h3 id="wd-student-name">Kai Zhu</h3>
      <a
        href="https://github.com/zk112211/webdev-client"
        id="wd-github"
        target="_blank"
        rel="noreferrer"
      >
        GitHub repository
      </a>
      <br />
      <a
        href="https://github.com/zk112211/webdev-server"
        id="wd-github-server"
        target="_blank"
        rel="noreferrer"
      >
        Server GitHub repository
      </a>
      <br />
      <a
        href={process.env.NEXT_PUBLIC_HTTP_SERVER}
        id="wd-server-root"
        target="_blank"
        rel="noreferrer"
      >
        Server (Render)
      </a>
      <ul>
        <li>
          <Link href="/labs/lab1" id="wd-lab1-link">
            Lab 1: HTML Examples
          </Link>
        </li>
        <li>
          <Link href="/labs/lab2" id="wd-lab2-link">
            Lab 2: CSS Basics
          </Link>
        </li>
        <li>
          <Link href="/labs/lab3" id="wd-lab3-link">
            Lab 3: JavaScript Fundamentals
          </Link>
        </li>
        <li>
          <Link href="/labs/lab4" id="wd-lab4-link">
            Lab 4
          </Link>
        </li>
        <li>
          <Link href="/labs/lab5" id="wd-lab5-link">
            Lab 5
          </Link>
        </li>
        <li>
          <Link href="/team" id="wd-labs-team-link">
            Final Project: Team &amp; Repositories
          </Link>
        </li>
        <li>
          <Link href="/" id="wd-kambaz-link">
            Kambaz
          </Link>
        </li>
      </ul>
    </div>
  );
}
