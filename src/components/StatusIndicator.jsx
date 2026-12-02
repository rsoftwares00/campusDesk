import { CheckCircle2, Clock, Loader2, XCircle, AlertCircle } from 'lucide-react';

const STATUS_CONFIG = {
  Resolved: { color: 'text-emerald-700', Icon: CheckCircle2 },
  Found: { color: 'text-emerald-700', Icon: CheckCircle2 },
  Claimed: { color: 'text-emerald-700', Icon: CheckCircle2 },
  Approved: { color: 'text-emerald-700', Icon: CheckCircle2 },
  Completed: { color: 'text-teal-700', Icon: CheckCircle2 },
  'In Progress': { color: 'text-sky-700', Icon: Loader2 },
  Pending: { color: 'text-amber-700', Icon: Clock },
  Submitted: { color: 'text-amber-700', Icon: AlertCircle },
  Declined: { color: 'text-rose-700', Icon: XCircle },
};

export default function StatusIndicator({ status }) {
  const cfg = STATUS_CONFIG[status] || { color: 'text-[#667085]', Icon: Clock };
  const { Icon } = cfg;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${cfg.color}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
