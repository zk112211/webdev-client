"use client";
import { useState } from "react";

type CalcResult = {
  a?: number;
  b?: number;
  operation?: string;
  result?: number;
  error?: string;
};

const SYMBOLS: Record<string, string> = {
  add: "+",
  subtract: "-",
  multiply: "×",
  divide: "÷",
};

export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("10");
  const [b, setB] = useState("5");
  const [operation, setOperation] = useState("add");
  const [response, setResponse] = useState<CalcResult | null>(null);
  const calculate = async () => {
    const params = new URLSearchParams({ a, b, operation });
    const res = await fetch(`/api/lab5/calculator?${params}`);
    setResponse(await res.json());
  };
  return (
    <div id="wd-calculator-next-api">
      <h3>Calculator (Next.js Web API)</h3>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <label>
          A:{" "}
          <input
            id="wd-calc-a"
            type="number"
            className="w-24 rounded border border-neutral-300 px-2 py-1"
            value={a}
            onChange={(e) => setA(e.target.value)}
          />
        </label>
        <label>
          B:{" "}
          <input
            id="wd-calc-b"
            type="number"
            className="w-24 rounded border border-neutral-300 px-2 py-1"
            value={b}
            onChange={(e) => setB(e.target.value)}
          />
        </label>
        <label>
          Operation:{" "}
          <select
            id="wd-calc-operation"
            className="rounded border border-neutral-300 bg-white px-2 py-1"
            value={operation}
            onChange={(e) => setOperation(e.target.value)}
          >
            <option value="add">+</option>
            <option value="subtract">-</option>
            <option value="multiply">×</option>
            <option value="divide">÷</option>
          </select>
        </label>
        <button
          type="button"
          id="wd-calc-submit"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          onClick={calculate}
        >
          Calculate
        </button>
      </div>
      {response &&
        (response.error ? (
          <p id="wd-calc-error" className="text-red-700">
            {response.error}
          </p>
        ) : (
          <p id="wd-calc-result">
            {response.a} {SYMBOLS[response.operation ?? ""]} {response.b} ={" "}
            <b>{response.result}</b>
          </p>
        ))}
      <hr />
    </div>
  );
}
