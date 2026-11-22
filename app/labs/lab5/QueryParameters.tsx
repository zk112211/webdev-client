"use client";
import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const linkClass =
  "me-2 mb-2 inline-block rounded bg-blue-600 px-3 py-1.5 text-sm text-white no-underline";

export default function QueryParameters() {
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  return (
    <div id="wd-query-parameters">
      <h3>Query Parameters</h3>
      <div className="mb-2 flex gap-2">
        <input
          id="wd-query-parameter-a"
          className="rounded border border-neutral-300 px-2 py-1"
          type="number"
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
        <input
          id="wd-query-parameter-b"
          className="rounded border border-neutral-300 px-2 py-1"
          type="number"
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
      </div>
      <a
        id="wd-query-parameter-add"
        className={linkClass}
        href={`${HTTP_SERVER}/lab5/calculator?operation=add&a=${a}&b=${b}`}
      >
        Add {a} + {b}
      </a>
      <a
        id="wd-query-parameter-subtract"
        className={linkClass}
        href={`${HTTP_SERVER}/lab5/calculator?operation=subtract&a=${a}&b=${b}`}
      >
        Subtract {a} - {b}
      </a>
      <a
        id="wd-query-parameter-multiply"
        className={linkClass}
        href={`${HTTP_SERVER}/lab5/calculator?operation=multiply&a=${a}&b=${b}`}
      >
        Multiply {a} &times; {b}
      </a>
      <a
        id="wd-query-parameter-divide"
        className={linkClass}
        href={`${HTTP_SERVER}/lab5/calculator?operation=divide&a=${a}&b=${b}`}
      >
        Divide {a} &divide; {b}
      </a>
      <hr />
    </div>
  );
}
