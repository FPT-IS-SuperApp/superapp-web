import { Upload } from "lucide-react";
import { useCallback } from "react";
import { Link, useParams } from "react-router";
import { AppIcon, StatusBadge, statuses } from "../../badges";
import { formatSize } from "../../fields";
import { ButtonLink, formatTime, LoadError, Notice, PageHeader, Skeleton, useLoad } from "../../ui";
import { can } from "../../session";
import { getApp } from "./api";
import { waitingVersion } from "./rules";
import type { MiniApp, Version } from "./types";

const back = { to: "/apps", label: "Danh sách mini-app" };

export function AppPage() {
  const { code = "" } = useParams();
  const [load, reload] = useLoad(useCallback(() => getApp(code), [code]));

  if (load.kind === "ready" && load.data) return <AppDetail app={load.data} />;
  return (
    <div className="px-4 pt-3 pb-6 sm:px-10">
      <PageHeader back={back} title="Mini-app">{null}</PageHeader>
      <div className="mt-4">
        {load.kind === "loading" && <Skeleton rows={4} />}
        {load.kind === "error" && <LoadError what="mini-app" onRetry={reload} />}
        {load.kind === "ready" && <p className="border-y border-line py-8 text-soft">Không có mini-app mã <span className="font-mono text-xs">{code}</span>.</p>}
      </div>
    </div>
  );
}

function AppDetail({ app }: { app: MiniApp }) {
  const waiting = waitingVersion(app.versions);
  const canUpload = app.ownTeam && can("developer");
  return (
    <div className="mx-auto max-w-[100rem] px-4 pt-3 pb-6 sm:px-10">
      <PageHeader back={back} icon={<AppIcon name={app.icon} isLarge />} title={app.name}>
        <p>{app.description}</p>
        <p className="mt-0.5 text-xs">Đội {app.team}, mã <span className="font-mono wrap-anywhere">{app.code}</span></p>
      </PageHeader>
      <Notice />
      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 className="text-base leading-6 font-semibold">Phiên bản</h2>
        {canUpload && !waiting && <ButtonLink to="upload"><Upload className="size-4" aria-hidden />Tải gói lên</ButtonLink>}
        {canUpload && waiting && (
          <p className="text-soft">Bản {waiting.number} {statuses[waiting.status].label.toLowerCase()}, chưa tải được gói mới</p>
        )}
      </div>
      {app.versions.length === 0 ? (
        <p className="mt-3 border-y border-line py-8 text-soft">Chưa có gói nào.</p>
      ) : (
        <VersionTable versions={app.versions} />
      )}
    </div>
  );
}

function VersionTable({ versions }: { versions: Version[] }) {
  return (
    <table className="mt-3 w-full border-y border-line text-left md:table-fixed">
      <thead className="bg-surface text-xs text-soft max-md:sr-only">
        <tr className="h-10 [&>th]:px-3 [&>th]:font-semibold [&>th]:whitespace-nowrap">
          <th scope="col" className="w-24">Số</th>
          <th scope="col" className="w-40">Trạng thái</th>
          <th scope="col">Ghi chú</th>
          <th scope="col" className="w-48">Người nộp</th>
          <th scope="col" className="w-28 text-right max-lg:hidden">Dung lượng</th>
        </tr>
      </thead>
      <tbody>
        {versions.map((version) => (
          <tr key={version.number} className={`border-t border-line bg-surface align-top [&>td]:px-3 [&>td]:py-3 ${version.reviewId && can("reviewer") ? "relative transition-colors duration-100 hover:bg-low" : ""}`}>
            <td className="font-mono text-xs leading-6 tabular-nums">
              {version.reviewId && can("reviewer") ? (
                <Link to={`/review/${version.reviewId}`} aria-label={`Mở gói ${version.number}`} className="underline underline-offset-2 -outline-offset-2 after:absolute after:inset-0">{version.number}</Link>
              ) : version.number}
            </td>
            <td>
              <StatusBadge status={version.status} />
              <div className="mt-1.5 md:hidden">
                {version.note && <p className="wrap-anywhere">{version.note}</p>}
                <p className="text-xs text-soft">{version.submittedBy}, {formatTime(version.submittedAt)}</p>
              </div>
            </td>
            <td className="wrap-anywhere max-md:hidden">{version.note}</td>
            <td className="max-md:hidden">
              <p>{version.submittedBy}</p>
              <p className="text-xs text-soft tabular-nums">{formatTime(version.submittedAt)}</p>
            </td>
            <td className="text-right tabular-nums max-lg:hidden">{formatSize(version.sizeKb * 1024)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
