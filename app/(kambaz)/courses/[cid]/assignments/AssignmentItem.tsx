import Link from "next/link";
import { FaFileAlt, FaTrash } from "react-icons/fa";
import { useAssignmentsStore } from "../../../store/assignmentsStore";
import * as client from "../../client";

export default function AssignmentItem({
  cid,
  aid,
  title,
  details,
}: {
  cid: string;
  aid: string;
  title: string;
  details: string;
}) {
  // TODO §4.10.6
  const deleteAssignment = useAssignmentsStore((state) => state.deleteAssignment);
  const confirmDelete = async () => {
    if (window.confirm(`Are you sure you want to remove ${title}?`)) {
      await client.deleteAssignment(aid);
      deleteAssignment(aid);
    }
  };
  return (
    <li className="wd-assignment-list-item mb-3 flex gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3">
      <FaFileAlt className="mt-1 shrink-0 text-xl text-green-700" />
      <div className="flex-1">
        <Link
          href={`/courses/${cid}/assignments/${aid}`}
          className="wd-assignment-link font-semibold text-neutral-900 no-underline"
        >
          {title}
        </Link>
        <div className="mt-1 text-sm text-neutral-600">{details}</div>
      </div>
      {/* TODO §4.10.6 */}
      <FaTrash
        className="mt-1 shrink-0 cursor-pointer text-red-600"
        onClick={confirmDelete}
        title="Delete assignment"
      />
    </li>
  );
}
