import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { AppIcon } from "../../badges";
import { SearchField, selectStyle } from "../../fields";
import { formatTime, LoadError, PageTitle, plain, Skeleton, useLoad } from "../../ui";
import { listApps } from "../apps/api";
import { publishedVersion, releasableVersion } from "../apps/rules";
import type { MiniApp } from "../apps/types";
import { listGroups } from "./api";
import type { Group } from "./types";

const load = async () => {
  const [apps, groups] = await Promise.all([listApps(), listGroups()]);
  // Mini-app chưa có bản nào được duyệt thì chưa có gì để phát hành hay thu hồi.
  const shown = apps.filter((app) => app.versions.some((v) => v.status === "approved" || v.status === "published" || v.status === "revoked"));
  return { groups, apps: shown.sort((a, b) => Number(!releasableVersion(a)) - Number(!releasableVersion(b))) };
};

export function ReleasesPage() {
  const [state, reload] = useLoad(load);
  return (
    <div className="mx-auto max-w-[100rem] px-4 py-6 sm:px-10">
      <PageTitle>Phát hành & thu hồi</PageTitle>
      <div className="mt-4">
        {state.kind === "loading" && <Skeleton rows={5} />}
        {state.kind === "error" && <LoadError what="danh sách phát hành" onRetry={reload} />}
        {state.kind === "ready" && state.data.apps.length === 0 && (
          <p className="border-y border-line py-8 text-soft">Chưa có bản nào được duyệt để phát hành.</p>
        )}
        {state.kind === "ready" && state.data.apps.length > 0 && <ReleaseList {...state.data} />}
      </div>
    </div>
  );
}

const filters: Record<string, { label: string; matches: (app: MiniApp) => boolean }> = {
  release: { label: "Có bản chờ phát hành", matches: (app) => releasableVersion(app) !== undefined },
  published: { label: "Đang phát hành", matches: (app) => publishedVersion(app) !== undefined },
};

function ReleaseList({ apps, groups }: { apps: MiniApp[]; groups: Group[] }) {
  const [query, setQuery] = useState("");
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "";
  const shown = apps.filter((app) => plain(`${app.name} ${app.team}`).includes(plain(query.trim())) && (filters[status]?.matches(app) ?? true));
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <SearchField label="Tìm mini-app hoặc đội" placeholder="Tìm mini-app, đội..." value={query} onChange={setQuery} />
        <select
          aria-label="Lọc theo tình trạng phát hành"
          value={status}
          onChange={(event) => setParams(event.target.value ? { status: event.target.value } : {}, { replace: true })}
          className={selectStyle}
        >
          <option value="">Tất cả mini-app</option>
          {Object.entries(filters).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>
      <p role="status" className="sr-only">{shown.length} mini-app</p>
      {shown.length === 0 ? (
        <p className="mt-3 border-y border-line py-8 text-soft">Không có mini-app nào khớp. Đổi từ khoá hoặc bộ lọc.</p>
      ) : (
        <table className="mt-3 w-full table-fixed border-y border-line text-left">
          <thead className="text-xs text-soft">
            <tr className="h-10 [&>th]:px-3 [&>th]:font-semibold">
              <th scope="col">Mini-app</th>
              <th scope="col" className="w-36">Đang phát hành</th>
              <th scope="col" className="w-[24%]">Nhóm đang dùng</th>
              <th scope="col" className="w-42">Phát hành lúc</th>
              <th scope="col" className="w-36">Chờ phát hành</th>
            </tr>
          </thead>
          <tbody>{shown.map((app) => <ReleaseRow key={app.code} app={app} groups={groups} />)}</tbody>
        </table>
      )}
    </>
  );
}

const None = ({ children }: { children: string }) => <span className="text-soft">{children}</span>;

function ReleaseRow({ app, groups }: { app: MiniApp; groups: Group[] }) {
  const published = publishedVersion(app);
  const waiting = releasableVersion(app);
  const names = groups.filter((g) => published?.release?.groups.includes(g.id)).map((g) => g.name);
  return (
    <tr className="relative border-t border-line transition-colors duration-100 hover:bg-low has-[a:focus-visible]:bg-low [&>td]:px-3 [&>td]:py-3">
      <td>
        <div className="flex items-center gap-3">
          <AppIcon name={app.icon} />
          <div className="min-w-0">
            <Link to={`/releases/${app.code}`} className="block font-semibold text-pretty -outline-offset-2 after:absolute after:inset-0">{app.name}</Link>
            <p className="text-xs text-soft">Đội {app.team}</p>
          </div>
        </div>
      </td>
      <td>
        {published ? (
          <span className="flex items-center gap-2 font-mono text-xs tabular-nums">
            <span aria-hidden className="size-1.5 rounded-full bg-on-ok" />{published.number}
          </span>
        ) : <None>Không có</None>}
      </td>
      <td>{names.join(", ")}</td>
      <td className="whitespace-nowrap tabular-nums">{published?.release && formatTime(published.release.at)}</td>
      <td>{waiting ? <span className="font-mono text-xs font-bold tabular-nums">{waiting.number}</span> : <None>Không có</None>}</td>
    </tr>
  );
}
