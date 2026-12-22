const styles: Record<string, string> = {
  REQUESTED: "bg-blue-100 text-blue-800",
  APPROVED: "bg-purple-100 text-purple-800",
  SCHEDULED: "bg-cyan-100 text-cyan-800",
  COLLECTED: "bg-[#E8ECDF] text-[#485B38]",
  AWAITING_PAYMENT: "bg-orange-100 text-orange-800",
  PENDING: "bg-orange-100 text-orange-800",
  PAID: "bg-green-100 text-green-800",
  COMPLETED: "bg-green-800 text-white",
  REJECTED: "bg-red-100 text-red-800",
  FAILED: "bg-red-100 text-red-800",
  CANCELLED: "bg-gray-200 text-gray-700",
};

export const statusClass = (status: string) =>
  `inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${styles[status] ?? styles.CANCELLED}`;
