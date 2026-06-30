const statusStyles: Record<string, string> = {
  new: "bg-red-100 text-red-700",
  acknowledged: "bg-orange-100 text-orange-700",
  assigned: "bg-blue-100 text-blue-700",
  resolved: "bg-green-100 text-green-700",
};

interface BadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyles[status] ?? "bg-gray-100 text-gray-700"} ${className}`}
    >
      {status}
    </span>
  );
}
