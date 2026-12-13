"use client";
import { useState } from "react";
import { FaTrash } from "react-icons/fa";
import * as client from "./client";
import type { Todo } from "./client";

export default function Lab6Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const run = async (action: () => Promise<void>) => {
    try {
      setMessage("");
      await action();
    } catch (error) {
      setMessage((error as Error).message);
    }
  };
  const findAll = () =>
    run(async () => setTodos(await client.fetchTodos()));
  const findCompleted = () =>
    run(async () => setTodos(await client.fetchCompletedTodos()));
  const create = () =>
    run(async () => {
      const todo = await client.createTodo({ title: title || "New Todo" });
      setTodos([...todos, todo]);
      setTitle("");
    });
  const toggle = (todo: Todo) =>
    run(async () => {
      const updated = { ...todo, completed: !todo.completed };
      await client.updateTodo(updated);
      setTodos(todos.map((t) => (t._id === todo._id ? updated : t)));
    });
  const remove = (todo: Todo) =>
    run(async () => {
      await client.deleteTodo(todo._id);
      setTodos(todos.filter((t) => t._id !== todo._id));
    });
  return (
    <div id="wd-lab6-todos">
      <h3>Lab 6 todos (Mongoose CRUD)</h3>
      <div className="mb-2 flex flex-wrap gap-2">
        <button
          type="button"
          id="wd-lab6-fetch-todos"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          onClick={() => void findAll()}
        >
          Find all
        </button>
        <button
          type="button"
          id="wd-lab6-fetch-completed"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          onClick={() => void findCompleted()}
        >
          Find completed
        </button>
        <button
          type="button"
          id="wd-lab6-create-todo"
          className="rounded bg-green-600 px-3 py-1.5 text-sm text-white"
          onClick={() => void create()}
        >
          Create
        </button>
      </div>
      <input
        id="wd-lab6-todo-title"
        className="mb-2 w-full max-w-md rounded border border-neutral-300 px-2 py-1"
        placeholder="New todo title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      {message && (
        <div id="wd-lab6-todo-message" className="mb-2 text-sm text-red-600">
          {message}
        </div>
      )}
      <ul className="max-w-md divide-y rounded border border-neutral-300">
        {todos.map((todo) => (
          <li key={todo._id} className="flex items-center gap-2 p-2">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => void toggle(todo)}
            />
            <span className={todo.completed ? "line-through" : ""}>
              {todo.title}
            </span>
            <FaTrash
              className="ms-auto cursor-pointer text-red-600"
              onClick={() => void remove(todo)}
            />
          </li>
        ))}
      </ul>
      <hr />
    </div>
  );
}
