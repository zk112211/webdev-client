"use client";
import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const linkClass =
  "me-2 mb-2 inline-block rounded bg-blue-600 px-3 py-1.5 text-sm text-white no-underline";
const inputClass = "mb-2 me-2 rounded border border-neutral-300 px-2 py-1";

export default function WorkingWithRemoteArrays() {
  const API = `${HTTP_SERVER}/lab5/todos`;
  const [todo, setTodo] = useState({
    id: "1",
    title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    completed: false,
  });
  return (
    <div id="wd-working-with-remote-arrays">
      <h3>Working with Arrays</h3>
      <h4>Retrieving Arrays</h4>
      <a id="wd-retrieve-todos" className={linkClass} href={API}>
        Get Todos
      </a>
      <h4>Retrieving an Item from an Array by ID</h4>
      <input
        id="wd-todo-id"
        className={inputClass}
        value={todo.id}
        onChange={(e) => setTodo({ ...todo, id: e.target.value })}
      />
      <a id="wd-retrieve-todo-by-id" className={linkClass} href={`${API}/${todo.id}`}>
        Get Todo by ID
      </a>
      <h4>Filtering Array Items</h4>
      <a
        id="wd-retrieve-completed-todos"
        className={linkClass}
        href={`${API}?completed=true`}
      >
        Get Completed Todos
      </a>
      <h4>Creating new Items in an Array</h4>
      <a id="wd-create-todo" className={linkClass} href={`${API}/create`}>
        Create Todo
      </a>
      <h4>Removing from an Array</h4>
      <a id="wd-remove-todo" className={linkClass} href={`${API}/${todo.id}/delete`}>
        Remove Todo with ID = {todo.id}
      </a>
      <h4>Updating an Item in an Array</h4>
      <div>
        <input
          className={inputClass}
          value={todo.id}
          onChange={(e) => setTodo({ ...todo, id: e.target.value })}
        />
        <input
          className={inputClass}
          value={todo.title}
          onChange={(e) => setTodo({ ...todo, title: e.target.value })}
        />
        <a
          id="wd-update-todo-title"
          className={linkClass}
          href={`${API}/${todo.id}/title/${todo.title}`}
        >
          Update Todo
        </a>
      </div>
      <div className="flex items-center">
        <input
          id="wd-todo-completed"
          type="checkbox"
          className="mb-2 me-2"
          checked={todo.completed}
          onChange={(e) => setTodo({ ...todo, completed: e.target.checked })}
        />
        <label htmlFor="wd-todo-completed" className="mb-2 me-2">
          Completed
        </label>
        <a
          id="wd-complete-todo"
          className={linkClass}
          href={`${API}/${todo.id}/completed/${todo.completed}`}
        >
          Complete Todo ID = {todo.id}
        </a>
      </div>
      <div>
        <input
          id="wd-todo-description"
          className={`${inputClass} w-96`}
          value={todo.description}
          onChange={(e) => setTodo({ ...todo, description: e.target.value })}
        />
        <a
          id="wd-describe-todo"
          className={linkClass}
          href={`${API}/${todo.id}/description/${todo.description}`}
        >
          Describe Todo ID = {todo.id}
        </a>
      </div>
      <hr />
    </div>
  );
}
