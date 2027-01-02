import { AppIcon } from "../../badges";
import { formatTime, LoadError, PageHeader, Skeleton, useLoad } from "../../ui";
import { listDecisions } from "./api";
import { OutcomeBadge } from "./parts";
import type { Decision } from "./types";

export function HistoryPage() {
  const [load, reload] = useLoad(listDecisions);
  return (
    <div className="mx-auto max-w-[100rem] px-4 py-6 sm:px-10">
      <PageHeader back={{ to: "/review", label: "Danh sách chờ duyệt" }} title="Đã xử lý">{null}</PageHeader>
      <div className="mt-4">
        {load.kind === "loading" && <Skeleton rows={4} />}
        {load.kind === "error" && <LoadError what="lịch sử kiểm duyệt" onRetry={reload} />}
        {load.kind === "ready" && load.data.length === 0 && (
          <p className="border-y border-line py-8 text-soft">Chưa có quyết định nào.</p>
        )}
        {load.kind === "ready" && load.data.length > 0 && <HistoryTable decisions={load.data} />}
      </div>
    </div>
  );
}

function HistoryTable({ decisions }: { decisions: Decision[] }) {
  return (
    <table className="w-full table-fixed border-y border-line bg-surface text-left">
      <thead className="text-xs text-soft max-md:sr-only">
        <tr className="h-10 [&>th]:px-3 [&>th]:font-semibold">
          <th scope="col">Mini-app</th>
          <th scope="col" className="w-30 max-md:hidden">Kết quả</th>
          <th scope="col" className="max-md:hidden">Lý do</th>
          <th scope="col" className="w-44 max-md:hidden">Người duyệt</th>
        </tr>
      </thead>
      <tbody>
        {decisions.map((decision) => {
          const reason = decision.reason || <span className="text-soft">Không ghi lý do</span>;
          return (
            <tr key={`${decision.id}-${decision.at}`} className="border-t border-line align-top [&>td]:px-3 [&>td]:py-3">
              <td>
                <div className="flex gap-3">
                  <AppIcon name={decision.icon} />
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {decision.app} <span className="font-mono text-xs font-normal tabular-nums">{decision.version}</span>
                    </p>
                    <p className="text-xs text-soft">Đội {decision.team}</p>
                    <div className="mt-2 md:hidden">
                      <OutcomeBadge outcome={decision.outcome} />
                      <p className="mt-1 wrap-anywhere">{reason}</p>
                      <p className="mt-1 text-xs text-soft">{decision.reviewer}, {formatTime(decision.at)}</p>
                    </div>
                  </div>
                </div>
              </td>
              <td className="max-md:hidden"><OutcomeBadge outcome={decision.outcome} /></td>
              <td className="wrap-anywhere max-md:hidden">{reason}</td>
              <td className="max-md:hidden">
                <p>{decision.reviewer}</p>
                <p className="text-xs text-soft tabular-nums">{formatTime(decision.at)}</p>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
