import { ArrowRight, Plus } from "lucide-react";
import { Link } from "react-router";
import { AppIcon, StatusBadge } from "../../badges";
import { ButtonLink, LoadError, PageTitle, Panel, Skeleton, useLoad } from "../../ui";
import { can, me } from "../../session";
import { getOverview } from "./api";
import type { Activity, Overview, Running, Task } from "./rules";

export function OverviewPage() {
  const [load, reload] = useLoad(getOverview);
  return (
    <div className="bg-page lg:min-h-full"><div className="mx-auto max-w-[100rem] px-4 py-6 sm:px-10">
      <div className="flex min-h-10 items-center justify-between gap-4">
        <PageTitle>Tổng quan</PageTitle>
        {can("developer") && <ButtonLink to="/apps"><Plus className="size-4" aria-hidden />Nộp gói mới</ButtonLink>}
      </div>
      <div className="mt-4">
        {load.kind === "loading" && <Skeleton rows={6} />}
        {load.kind === "error" && <LoadError what="trang tổng quan" onRetry={reload} />}
        {load.kind === "ready" && <Content overview={load.data} />}
      </div>
    </div></div>
  );
}

function Content({ overview: { counts, tasks, running, activities } }: { overview: Overview }) {
  const queue = can("reviewer") ? "/review" : "/apps?status=pending";
  return (
    <>
      <ul className="grid grid-cols-2 divide-x divide-line overflow-hidden rounded-lg border border-line bg-surface lg:grid-cols-4">
        <Count value={counts.pending} label="Chờ duyệt" to={queue} />
        <Count value={counts.high} label="Có Cao hoặc bí mật" to={can("reviewer") ? "/review?level=high" : queue} isBad={counts.high > 0} />
        <Count value={counts.release} label="Đã duyệt, chờ phát hành" to={can("admin") ? "/releases?status=release" : "/apps?status=release"} />
        <Count value={counts.broken} label="Kiểm tra lỗi, không hợp lệ" to="/apps?status=broken" />
      </ul>
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)]">
        <Panel title="Cần xử lý ngay" action={<SeeAll to={can("reviewer") ? "/review" : "/apps"} label="Xem tất cả gói chờ duyệt" />}>
          {tasks.length === 0 ? <Empty>Không còn gói nào cần xử lý.</Empty> : <TaskTable tasks={tasks} />}
        </Panel>
        <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-y-8">
          <Panel title="Đang phát hành" action={<SeeAll to={can("admin") ? "/releases?status=published" : "/apps"} label="Xem tất cả bản đang phát hành" />}>
            {running.length === 0 && <Empty>Chưa có mini-app nào đang phát hành.</Empty>}
            <ul>{running.map((row) => <RunningRow key={row.to} row={row} />)}</ul>
          </Panel>
          <Panel title="Hoạt động gần đây">
            {activities.length === 0 && <Empty>Chưa có hoạt động nào.</Empty>}
            <ol className="mt-3">{activities.map((activity) => <ActivityRow key={activity.at + activity.kind + activity.app} activity={activity} />)}</ol>
          </Panel>
        </div>
      </div>
    </>
  );
}

const Empty = ({ children }: { children: string }) => <p className="pt-5 text-soft">{children}</p>;

function Count({ value, label, to, isBad = false }: { value: number; label: string; to: string; isBad?: boolean }) {
  return (
    <li>
      <Link to={to} className="block px-4 py-3 -outline-offset-2 transition-colors duration-100 hover:bg-low">
        <span className={`block text-[28px] leading-9 font-bold tabular-nums ${isBad ? "text-error" : ""}`}>{value}</span>
        <span className="text-soft">{label}</span>
      </Link>
    </li>
  );
}

const SeeAll = ({ to, label }: { to: string; label: string }) => (
  <Link to={to} aria-label={label} className="inline-flex min-h-10 items-center gap-1 text-soft hover:text-ink">
    Xem tất cả<ArrowRight className="size-4" aria-hidden />
  </Link>
);

const rowLink = "-outline-offset-2 after:absolute after:inset-0";
const row = "relative border-line not-first:border-t transition-colors duration-100 hover:bg-low has-[a:focus-visible]:bg-low";

function TaskTable({ tasks }: { tasks: Task[] }) {
  return (
    <table className="w-full table-fixed text-left">
      <thead className="text-xs text-soft">
        <tr className="h-9 border-b border-line [&>th]:px-2 [&>th]:font-semibold">
          <th scope="col">Mini-app & phiên bản</th>
          <th scope="col" className="w-23 max-[1400px]:hidden">Đội</th>
          <th scope="col" className="w-32">Trạng thái</th>
          <th scope="col" className="w-49">Vấn đề chính</th>
        </tr>
      </thead>
      <tbody>
        {tasks.map((task) => (
          <tr key={`${task.app}-${task.version}`} className={`${row} [&>td]:px-2 [&>td]:py-3`}>
            <td>
              <div className="flex items-center gap-3">
                <AppIcon name={task.icon} />
                <div className="min-w-0">
                  <Link to={task.to} className={`block font-semibold text-pretty ${rowLink}`}>{task.app}</Link>
                  <p className="text-xs leading-[18px] text-soft">
                    <span className="font-mono tabular-nums">{task.version}</span>
                    <span className="min-[1400px]:hidden">, đội {task.team}</span>
                  </p>
                </div>
              </div>
            </td>
            <td className="whitespace-nowrap max-[1400px]:hidden">{task.team}</td>
            <td><StatusBadge status={task.status} /></td>
            <td><span className={task.isHigh ? "font-semibold text-on-bad" : ""}>{task.issue}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const RunningRow = ({ row: { to, app, version, next } }: { row: Running }) => (
  <li className={`${row} px-2 py-2`}>
    <div className="flex items-baseline justify-between gap-4">
      <Link to={to} className={`font-semibold text-pretty ${rowLink}`}>{app}</Link>
      <span className="flex shrink-0 items-center gap-2 font-mono text-xs tabular-nums">
        <span aria-hidden className="size-1.5 rounded-full bg-on-ok" />
        {version}
      </span>
    </div>
    <p className="text-xs leading-[18px] text-soft">
      {next ? <>Có <span className="font-mono">{next.version}</span> {next.isApproved ? "chờ phát hành" : "chờ duyệt"}</> : "Không có bản mới"}
    </p>
  </li>
);

const verbs: Record<Activity["kind"], string> = {
  submitted: "nộp", approved: "duyệt", rejected: "từ chối", recheck: "yêu cầu kiểm lại", published: "phát hành", revoked: "thu hồi",
};

const clock = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" });
const dayMonth = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit" });

function formatMoment(iso: string) {
  const date = new Date(iso);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === new Date().toDateString()) return clock.format(date);
  return date.toDateString() === yesterday.toDateString() ? "Hôm qua" : dayMonth.format(date);
}

const ActivityRow = ({ activity: { at, who, kind, app, version } }: { activity: Activity }) => (
  <li className="group flex gap-3">
    <time dateTime={at} className="w-13 shrink-0 font-mono text-xs leading-5 whitespace-nowrap text-soft">{formatMoment(at)}</time>
    <span aria-hidden className="relative w-2 shrink-0">
      <span className={`absolute top-1.5 left-0 z-10 size-2 rounded-full ${kind === "revoked" || kind === "rejected" ? "bg-error" : "bg-outline"}`} />
      <span className="absolute top-3 -bottom-1.5 left-[3.5px] w-px bg-line group-last:hidden" />
    </span>
    <p className="min-w-0 pb-3 text-pretty group-last:pb-0">
      {who === me().name ? "Bạn" : who} {verbs[kind]} <span className="font-semibold">{app}</span> <span className="font-mono text-xs">{version}</span>
    </p>
  </li>
);
