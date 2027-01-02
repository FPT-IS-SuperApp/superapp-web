import { useCallback } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { AppIcon, StatusBadge } from "../../badges";
import { formatTime, LoadError, Notice, PageHeader, Panel, Skeleton, useLoad } from "../../ui";
import { getApp } from "../apps/api";
import { publishedVersion, releasableVersion } from "../apps/rules";
import type { MiniApp, Version } from "../apps/types";
import { ReleasePanel } from "./ReleasePanel";
import { listGroups } from "./api";
import type { Group } from "./types";

const back = { to: "/releases", label: "Phát hành & thu hồi" };
const handled = (version: Version) => version.status === "approved" || version.status === "published" || version.status === "revoked";

export function ReleasePage() {
  const { code = "" } = useParams();
  const [load, reload] = useLoad(
    useCallback(async () => {
      const [app, groups] = await Promise.all([getApp(code), listGroups()]);
      return { app, groups };
    }, [code]),
  );

  if (load.kind === "ready" && load.data.app) return <ReleaseDetail app={load.data.app} groups={load.data.groups} onReload={reload} />;
  return (
    <div className="mx-auto max-w-[100rem] px-4 pt-3 pb-6 sm:px-10">
      <PageHeader back={back} title="Mini-app">{null}</PageHeader>
      <div className="mt-4">
        {load.kind === "loading" && <Skeleton rows={4} />}
        {load.kind === "error" && <LoadError what="mini-app" onRetry={reload} />}
        {load.kind === "ready" && <p className="border-y border-line py-8 text-soft">Không có mini-app mã <span className="font-mono text-xs">{code}</span>.</p>}
      </div>
    </div>
  );
}

function ReleaseDetail({ app, groups, onReload }: { app: MiniApp; groups: Group[]; onReload: () => void }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const versions = app.versions.filter(handled);
  const published = publishedVersion(app);
  const selected = versions.find((v) => v.number === params.get("version")) ?? releasableVersion(app) ?? published ?? versions[0];
  return (
    <div className="bg-page lg:min-h-full"><div className="mx-auto max-w-[100rem] px-4 pt-3 pb-6 sm:px-10">
      <PageHeader back={back} icon={<AppIcon name={app.icon} isLarge />} title={app.name}>
        <p>Đội {app.team}</p>
        <p>{published ? <>Đang phát hành <span className="font-mono text-xs">{published.number}</span></> : "Không có bản nào đang phát hành"}</p>
      </PageHeader>
      <Notice />
      {!selected ? (
        <p className="mt-6 border-y border-line py-8 text-soft">Chưa có bản nào được duyệt để phát hành.</p>
      ) : (
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)]">
          <Panel title="Phiên bản">
            <ul className="divide-y divide-line">
              {versions.map((version) => (
                <VersionRow key={version.number} version={version} groups={groups} isCurrent={version === selected} />
              ))}
            </ul>
          </Panel>
          <ReleasePanel
            key={`${selected.number}-${selected.status}`}
            app={app}
            version={selected}
            published={published}
            groups={groups}
            onReload={onReload}
            onDone={(message, next) => {
              navigate(next ? `?version=${next}` : "", { replace: true, state: message });
              onReload();
            }}
          />
        </div>
      )}
    </div></div>
  );
}

function VersionRow({ version, groups, isCurrent }: { version: Version; groups: Group[]; isCurrent: boolean }) {
  const { number, status, release, revocation, note } = version;
  const names = groups.filter((g) => release?.groups.includes(g.id)).map((g) => g.name).join(", ");
  return (
    <li className={`relative flex items-start gap-4 px-3 py-3 transition-colors duration-100 hover:bg-low has-[a:focus-visible]:bg-low ${isCurrent ? "bg-container" : ""}`}>
      <Link
        to={`?version=${number}`}
        replace
        aria-current={isCurrent || undefined}
        className="w-14 shrink-0 font-mono text-xs leading-6 font-bold tabular-nums -outline-offset-2 after:absolute after:inset-0"
      >
        {number}
      </Link>
      <span className="w-34 shrink-0"><StatusBadge status={status} /></span>
      <div className="min-w-0 leading-6">
        {status === "revoked" && <p className="wrap-anywhere">{note}</p>}
        {status === "published" && <p>{names}</p>}
        {status === "approved" && <p className="text-soft">{release ? "Từng phát hành, phát hành lại không cần duyệt" : "Chưa phát hành"}</p>}
        {status === "published" && release && <p className="text-xs text-soft">{release.by} phát hành lúc {formatTime(release.at)}</p>}
        {revocation && <p className="text-xs text-soft">{revocation.by} thu hồi lúc {formatTime(revocation.at)}</p>}
      </div>
    </li>
  );
}
