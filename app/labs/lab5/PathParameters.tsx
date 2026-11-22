"use client";
import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const linkClass =
  "me-2 mb-2 inline-block rounded bg-blue-600 px-3 py-1.5 text-sm text-white no-underline";

export default function PathParameters() {
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  return (
    <div id="wd-path-parameters">
      <h3>Path Parameters</h3>
      <div className="mb-2 flex gap-2">
        <input
          id="wd-path-parameter-a"
          className="rounded border border-neutral-300 px-2 py-1"
          type="number"
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
        <input
          id="wd-path-parameter-b"
          className="rounded border border-neutral-300 px-2 py-1"
          type="number"
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
      </div>
      <a
        id="wd-path-parameter-add"
        className={linkClass}
        href={`${HTTP_SERVER}/lab5/add/${a}/${b}`}
      >
        Add {a} + {b}
      </a>
      <a
        id="wd-path-parameter-subtract"
        className={linkClass}
        href={`${HTTP_SERVER}/lab5/subtract/${a}/${b}`}
      >
        Subtract {a} - {b}
      </a>
      <a
        id="wd-path-parameter-multiply"
        className={linkClass}
        href={`${HTTP_SERVER}/lab5/multiply/${a}/${b}`}
      >
        Multiply {a} &times; {b}
      </a>
      <a
        id="wd-path-parameter-divide"
        className={linkClass}
        href={`${HTTP_SERVER}/lab5/divide/${a}/${b}`}
      >
        Divide {a} &divide; {b}
      </a>
      <hr />
    </div>
  );
}
