import { Status } from "../backend";

interface Props {
  status: Status;
}

export default function StatusBadge({ status }: Props) {
  const config = {
    [Status.pending]: {
      label: "Pending",
      className: "bg-amber-100 text-amber-800 border border-amber-200",
    },
    [Status.inReview]: {
      label: "In Review",
      className: "bg-blue-100 text-blue-800 border border-blue-200",
    },
    [Status.completed]: {
      label: "Completed",
      className: "bg-green-100 text-green-800 border border-green-200",
    },
  };

  const { label, className } = config[status] ?? config[Status.pending];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${className}`}
    >
      {label}
    </span>
  );
}
