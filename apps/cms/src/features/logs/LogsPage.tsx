import { useState } from "react";
import { SearchField, selectStyle } from "../../fields";
import { formatTime, LoadError, PageTitle, plain, Skeleton, useLoad } from "../../ui";
import { actionLabel, listLogs, type LogEntry } from "./api";

export function LogsPage() {
  const [load, reload] = useLoad(listLogs);
  return (
    <div className="mx-auto max-w-[100rem] px-4 py-6 sm:px-10">
      <PageTitle>Nhật ký</PageTitle>
      <div className="mt-4">
        {load.kind === "loading" && <Skeleton rows={8} />}
        {load.kind === "error" && <LoadError what="nhật ký" onRetry={reload} />}
        {load.kind === "ready" && load.data.length === 0 && <p className="border-y border-line py-8 text-soft">Chưa có thao tác nào.</p>}
        {load.kind === "ready" && load.data.length > 0 && <LogList entries={load.data} />}
      </div>
    </div>
  );
}

const ranges = [
  { days: 0, label: "Mọi thời gian" },
  { days: 1, label: "Hôm nay" },
  { days: 7, label: "7 ngày qua" },
  { days: 30, label: "30 ngày qua" },
];

/** 1 ngày là từ 0 giờ hôm nay. */
function startOf(days: number) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days + 1);
  return start.toISOString();
}

function LogList({ entries }: { entries: LogEntry[] }) {
  const [query, setQuery] = useState("");
  const [who, setWho] = useState("");
  const [action, setAction] = useState("");
  const [days, setDays] = useState(0);
  const actors = [...new Set(entries.map((entry) => entry.who))].sort((a, b) => a.localeCompare(b, "vi"));
  const since = days > 0 ? startOf(days) : "";
  const shown = entries.filter(
    (entry) => plain(entry.target).includes(plain(query.trim())) && (!who || entry.who === who) && (!action || entry.action === action) && entry.at >= since,
  );
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <SearchField label="Tìm đối tượng" placeholder="Tìm mini-app, người, nhóm..." value={query} onChange={setQuery} />
        <select aria-label="Lọc theo người làm" value={who} onChange={(event) => setWho(event.target.value)} className={selectStyle}>
          <option value="">Mọi người</option>
          {actors.map((name) => <option key={name}>{name}</option>)}
        </select>
        <select aria-label="Lọc theo hành động" value={action} onChange={(event) => setAction(event.target.value)} className={selectStyle}>
          <option value="">Mọi hành động</option>
          {Object.entries(actionLabel).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <select aria-label="Lọc theo thời gian" value={days} onChange={(event) => setDays(Number(event.target.value))} className={selectStyle}>
          {ranges.map((range) => <option key={range.days} value={range.days}>{range.label}</option>)}
        </select>
        <p role="status" className="text-soft tabular-nums sm:ml-auto">{shown.length} dòng</p>
      </div>
      {shown.length === 0 ? (
        <p className="mt-3 border-y border-line py-8 text-soft">Không có dòng nào khớp. Đổi bộ lọc.</p>
      ) : (
        <table className="mt-3 w-full table-fixed border-y border-line text-left">
          <thead className="text-xs text-soft">
            <tr className="h-10 [&>th]:px-3 [&>th]:font-semibold">
              <th scope="col" className="w-42">Thời điểm</th>
              <th scope="col" className="w-46">Người làm</th>
              <th scope="col" className="w-42">Hành động</th>
              <th scope="col">Đối tượng</th>
              <th scope="col">Chi tiết</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((entry) => (
              <tr key={entry.id} className="border-t border-line align-top [&>td]:px-3 [&>td]:py-3">
                <td className="whitespace-nowrap text-soft tabular-nums">{formatTime(entry.at)}</td>
                <td>{entry.who}</td>
                <td>{actionLabel[entry.action]}</td>
                <td className="font-semibold wrap-anywhere">{entry.target}</td>
                <td className="wrap-anywhere text-soft">
                  {entry.before !== undefined ? `${entry.before} → ${entry.after}` : entry.after}
                  {entry.reason}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
