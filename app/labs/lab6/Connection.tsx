"use client";
import { useState } from "react";
import * as client from "./client";

export default function ConnectionStatus() {
  const [status, setStatus] = useState("Click to read the connection status.");
  const readStatus = async () => {
    try {
      setStatus(JSON.stringify(await client.fetchStatus(), null, 2));
    } catch (error) {
      setStatus(`Unable to reach the server: ${(error as Error).message}`);
    }
  };
  return (
    <div id="wd-lab6-connection">
      <h3>MongoDB connection</h3>
      <p>
        The server reads <code>DATABASE_CONNECTION_STRING</code> and reports
        whether Mongoose is connected.
      </p>
      <button
        type="button"
        id="wd-lab6-status"
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
        onClick={() => void readStatus()}
      >
        Read connection status
      </button>
      <a
        id="wd-lab6-status-link"
        href={`${client.LAB6_API}/status`}
        className="ms-2 text-sm text-blue-700 underline"
      >
        {client.LAB6_API}/status
      </a>
      <pre id="wd-lab6-status-output" className="mt-2 overflow-x-auto text-sm">
        {status}
      </pre>
      <hr />
    </div>
  );
}
