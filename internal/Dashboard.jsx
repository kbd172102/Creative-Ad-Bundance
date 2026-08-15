import { useMemo, useState } from "react";

/**
 * Mock data below is shaped to match what a future `GET /api/batches`
 * response would look like, so swapping MOCK_BATCHES for real fetched
 * data is a one-line change in Dashboard's default prop.
 */
const CLIENTS = ["Threadbeast", "ARMRA", "Kinfield", "Nordlight Coffee"];
const STRATEGISTS = ["Jordan Ellis", "Priya Nair", "Marcus Webb"];
const STAGES = ["Concept", "Script", "Storyboard", "Video"];
const STATUSES = [
  "Generated",
  "In Review",
  "Done",
  "Sent to Client",
  "Revision Requested",
];

const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
const daysAgo = (d) => hoursAgo(d * 24);

const MOCK_BATCHES = [
  {
    id: "b-1042",
    client: "Threadbeast",
    stage: "Concept",
    status: "In Review",
    assignedTo: "Jordan Ellis",
    updatedAt: hoursAgo(6),
    reviewSince: hoursAgo(6),
    itemCount: 14,
  },
  {
    id: "b-1039",
    client: "ARMRA",
    stage: "Storyboard",
    status: "In Review",
    assignedTo: "Priya Nair",
    updatedAt: hoursAgo(26),
    reviewSince: hoursAgo(26),
    itemCount: 6,
  },
  {
    id: "b-1044",
    client: "Kinfield",
    stage: "Script",
    status: "Revision Requested",
    assignedTo: "Marcus Webb",
    updatedAt: hoursAgo(3),
    reviewSince: null,
    itemCount: 8,
  },
  {
    id: "b-1046",
    client: "Threadbeast",
    stage: "Video",
    status: "Generated",
    assignedTo: "Priya Nair",
    updatedAt: hoursAgo(0.3),
    reviewSince: null,
    itemCount: 4,
  },
  {
    id: "b-1031",
    client: "Nordlight Coffee",
    stage: "Concept",
    status: "Sent to Client",
    assignedTo: "Jordan Ellis",
    updatedAt: daysAgo(2),
    reviewSince: null,
    itemCount: 10,
  },
  {
    id: "b-1028",
    client: "ARMRA",
    stage: "Video",
    status: "In Review",
    assignedTo: "Marcus Webb",
    updatedAt: daysAgo(3),
    reviewSince: daysAgo(3),
    itemCount: 3,
  },
  {
    id: "b-1019",
    client: "Kinfield",
    stage: "Storyboard",
    status: "Done",
    assignedTo: "Priya Nair",
    updatedAt: daysAgo(5),
    reviewSince: null,
    itemCount: 6,
  },
  {
    id: "b-1048",
    client: "Nordlight Coffee",
    stage: "Script",
    status: "Generated",
    assignedTo: "Jordan Ellis",
    updatedAt: hoursAgo(1),
    reviewSince: null,
    itemCount: 5,
  },
];

function msSince(iso) {
  return Date.now() - new Date(iso).getTime();
}

function formatRelative(iso) {
  const min = Math.floor(msSince(iso) / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

function formatWaiting(iso) {
  const min = Math.floor(msSince(iso) / 60000);
  if (min < 60) return `${Math.max(min, 1)}m`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h`;
  const day = Math.floor(hr / 24);
  const remHr = hr % 24;
  return remHr ? `${day}d ${remHr}h` : `${day}d`;
}

const STATUS_STYLES = {
  Generated: "bg-slate-100 text-slate-600",
  "In Review": "bg-amber-100 text-amber-700",
  Done: "bg-emerald-100 text-emerald-700",
  "Sent to Client": "bg-blue-100 text-blue-700",
  "Revision Requested": "bg-rose-100 text-rose-700",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`int-status-badge inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${
        STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}

function StrategistChip({ name }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("");
  return (
    <span className="int-strategist-chip inline-flex items-center gap-2 text-sm text-[#15151b]/80">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#6b47ff]/10 text-[11px] font-semibold text-[#6b47ff]">
        {initials}
      </span>
      {name}
    </span>
  );
}

function FilterSelect({ label, value, options, onChange }) {
  return (
    <label className="int-filter-select flex flex-col gap-1 text-xs font-medium text-[#15151b]/50">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-[#15151b]/10 bg-white px-3 py-2 text-sm text-[#15151b] outline-none transition focus:border-[#6b47ff]"
      >
        <option value="All">All</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

function ReviewQueueCard({ batch, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(batch)}
      className="int-review-card flex min-w-[220px] flex-1 flex-col gap-2 rounded-xl border border-[#6b47ff]/15 bg-[#6b47ff]/5 px-4 py-3 text-left transition hover:border-[#6b47ff]/40 hover:bg-[#6b47ff]/10"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold text-[#15151b]">{batch.client}</span>
        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-[#6b47ff]">
          {batch.stage}
        </span>
      </div>
      <span className="text-xs text-[#15151b]/60">
        Waiting {formatWaiting(batch.reviewSince)}
      </span>
    </button>
  );
}

function BatchRow({ batch, onClick }) {
  return (
    <tr
      onClick={() => onClick(batch)}
      className="int-batch-row cursor-pointer border-b border-[#15151b]/10 last:border-0 transition hover:bg-[#f4f4f7]"
    >
      <td className="px-4 py-3 text-sm font-medium text-[#15151b]">{batch.client}</td>
      <td className="px-4 py-3 text-sm text-[#15151b]/70">{batch.stage}</td>
      <td className="px-4 py-3">
        <StatusBadge status={batch.status} />
      </td>
      <td className="px-4 py-3">
        <StrategistChip name={batch.assignedTo} />
      </td>
      <td className="px-4 py-3 text-right text-sm text-[#15151b]/50">
        {formatRelative(batch.updatedAt)}
      </td>
    </tr>
  );
}

export default function Dashboard({ batches = MOCK_BATCHES, onRowClick = () => {} }) {
  const [clientFilter, setClientFilter] = useState("All");
  const [stageFilter, setStageFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [strategistFilter, setStrategistFilter] = useState("All");

  const needsReview = useMemo(
    () =>
      batches
        .filter((b) => b.status === "In Review")
        .sort((a, b) => new Date(a.reviewSince) - new Date(b.reviewSince)),
    [batches]
  );

  const filtered = useMemo(
    () =>
      batches
        .filter((b) => clientFilter === "All" || b.client === clientFilter)
        .filter((b) => stageFilter === "All" || b.stage === stageFilter)
        .filter((b) => statusFilter === "All" || b.status === statusFilter)
        .filter((b) => strategistFilter === "All" || b.assignedTo === strategistFilter)
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)),
    [batches, clientFilter, stageFilter, statusFilter, strategistFilter]
  );

  const hasActiveFilters =
    clientFilter !== "All" || stageFilter !== "All" || statusFilter !== "All" || strategistFilter !== "All";

  const clearFilters = () => {
    setClientFilter("All");
    setStageFilter("All");
    setStatusFilter("All");
    setStrategistFilter("All");
  };

  return (
    <div className="int-dashboard min-h-screen bg-[#f4f4f7] px-8 py-10 font-[Poppins,ui-sans-serif,system-ui,sans-serif] text-[#15151b]">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-[#15151b]/60">
          Every active client batch, and what needs your review right now.
        </p>

        {/* Needs your review */}
        <section className="int-review-queue mt-8">
          <div className="mb-3 flex items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[#15151b]/70">
              Needs your review
            </h2>
            {needsReview.length > 0 && (
              <span className="rounded-full bg-[#6b47ff] px-2 py-0.5 text-[11px] font-semibold text-white">
                {needsReview.length}
              </span>
            )}
          </div>
          {needsReview.length === 0 ? (
            <div className="rounded-xl border border-[#15151b]/10 bg-white px-4 py-4 text-sm text-[#15151b]/50">
              You're all caught up — nothing waiting on review.
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {needsReview.map((batch) => (
                <ReviewQueueCard key={batch.id} batch={batch} onClick={onRowClick} />
              ))}
            </div>
          )}
        </section>

        {/* Filters */}
        <section className="int-filters mt-10 flex flex-wrap items-end gap-4">
          <FilterSelect label="Client" value={clientFilter} options={CLIENTS} onChange={setClientFilter} />
          <FilterSelect label="Stage" value={stageFilter} options={STAGES} onChange={setStageFilter} />
          <FilterSelect label="Status" value={statusFilter} options={STATUSES} onChange={setStatusFilter} />
          <FilterSelect
            label="Strategist"
            value={strategistFilter}
            options={STRATEGISTS}
            onChange={setStrategistFilter}
          />
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="mb-[1px] text-xs font-medium text-[#6b47ff] hover:underline"
            >
              Clear filters
            </button>
          )}
        </section>

        {/* Batch list */}
        <section className="int-batch-list mt-4 overflow-hidden rounded-xl border border-[#15151b]/10 bg-white">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[#15151b]/10 text-left text-xs font-medium uppercase tracking-wide text-[#15151b]/40">
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Stage</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Strategist</th>
                <th className="px-4 py-3 text-right font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((batch) => (
                <BatchRow key={batch.id} batch={batch} onClick={onRowClick} />
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-[#15151b]/50">
              No batches match these filters.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
