import { Plus } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { AppIcon, StatusBadge, statuses } from "../../badges";
import { ButtonLink, formatTime, formatWait, LoadError, Notice, PageTitle, plain, Skeleton, useLoad } from "../../ui";
import { SearchField, selectStyle } from "../../fields";
import { can } from "../../session";
import { listApps } from "./api";
import { brokenVersion, publishedVersion, releasableVersion } from "./rules";
import type { MiniApp } from "./types";

export function AppsPage() {
  const [load, reload] = useLoad(listApps);
  return (
    <div className="mx-auto max-w-[100rem] px-4 py-6 sm:px-10">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <PageTitle>Mini-app & phiên bản</PageTitle>
        {can("developer") && <ButtonLink to="/apps/new"><Plus className="size-4" aria-hidden />Đăng ký mini-app</ButtonLink>}
      </div>
      <Notice />
      <div className="mt-4">
        {load.kind === "loading" && <Skeleton rows={6} />}
        {load.kind === "error" && <LoadError what="danh sách mini-app" onRetry={reload} />}
        {load.kind === "ready" && load.data.length === 0 && (
          <p className="border-y border-line py-8 text-soft">Chưa có mini-app nào.{can("developer") && " Đăng ký mini-app trước, rồi tải gói lên."}</p>
        )}
        {load.kind === "ready" && load.data.length > 0 && <AppList apps={load.data} />}
      </div>
    </div>
  );
}

/** Hai bộ lọc mở từ trang tổng quan, ngoài lọc theo trạng thái bản mới nhất. */
const needs: Record<string, { label: string; matches: (app: MiniApp) => boolean }> = {
  release: { label: "Có bản chờ phát hành", matches: (app) => releasableVersion(app) !== undefined },
  broken: { label: "Kiểm tra lỗi hoặc không hợp lệ", matches: (app) => brokenVersion(app) !== undefined },
};

function AppList({ apps }: { apps: MiniApp[] }) {
  const [query, setQuery] = useState("");
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "";
  const shown = apps.filter(
    (app) => plain(`${app.name} ${app.code} ${app.team}`).includes(plain(query.trim())) && (!status || (needs[status]?.matches(app) ?? app.versions[0]?.status === status)),
  );
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <SearchField label="Tìm mini-app" placeholder="Tìm theo tên, mã, đội" value={query} onChange={setQuery} />
        <select
          aria-label="Lọc theo trạng thái bản mới nhất"
          value={status}
          onChange={(event) => setParams(event.target.value ? { status: event.target.value } : {}, { replace: true })}
          className={selectStyle}
        >
          <option value="">Mọi trạng thái</option>
          {Object.entries(needs).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
          {Object.entries(statuses).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <p role="status" className="text-soft tabular-nums sm:ml-auto">{shown.length} mini-app</p>
      </div>
      {shown.length === 0 ? (
        <p className="mt-3 border-y border-line py-8 text-soft">Không có mini-app nào khớp. Đổi từ khoá hoặc trạng thái.</p>
      ) : (
        <AppTable apps={shown} />
      )}
    </>
  );
}

function AppTable({ apps }: { apps: MiniApp[] }) {
  return (
    <table className="mt-3 w-full border-y border-line text-left md:table-fixed">
      <thead className="bg-surface text-xs text-soft max-md:sr-only">
        <tr className="h-10 [&>th]:px-3 [&>th]:font-semibold [&>th]:whitespace-nowrap">
          <th scope="col">Mini-app</th>
          <th scope="col" className="w-32">Đội</th>
          <th scope="col" className="w-36 max-lg:hidden">Đang phát hành</th>
          <th scope="col" className="w-60">Bản mới nhất</th>
          <th scope="col" className="w-34 text-right max-lg:hidden">Nộp</th>
        </tr>
      </thead>
      <tbody>{apps.map((app) => <AppRow key={app.code} app={app} />)}</tbody>
    </table>
  );
}

function AppRow({ app }: { app: MiniApp }) {
  const published = publishedVersion(app);
  const latest = app.versions[0];
  const newest = latest ? (
    <span className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-xs tabular-nums">{latest.number}</span>
      <StatusBadge status={latest.status} />
    </span>
  ) : <span className="text-soft">Chưa có gói</span>;
  return (
    <tr className="relative border-t border-line bg-surface transition-colors duration-100 hover:bg-low has-[a:focus-visible]:bg-low">
      <td className="px-3 py-3 max-md:w-full max-md:max-w-0">
        <div className="flex gap-3">
          <AppIcon name={app.icon} />
          <div className="min-w-0">
            <Link to={`/apps/${app.code}`} title={app.name} className="block truncate font-semibold -outline-offset-2 after:absolute after:inset-0">{app.name}</Link>
            <p className="truncate font-mono text-xs leading-[18px] text-soft">{app.code}</p>
            <div className="mt-1.5 md:hidden">{newest}</div>
          </div>
        </div>
      </td>
      <td className="truncate px-3 max-md:hidden">{app.team}</td>
      <td className="px-3 max-lg:hidden">{published ? <span className="font-mono text-xs tabular-nums">{published.number}</span> : <span className="text-soft">Chưa có</span>}</td>
      <td className="px-3 max-md:hidden">{newest}</td>
      <td className="px-3 text-right whitespace-nowrap tabular-nums max-lg:hidden" title={latest && formatTime(latest.submittedAt)}>
        {latest && `${formatWait(latest.submittedAt)} trước`}
      </td>
    </tr>
  );
}
