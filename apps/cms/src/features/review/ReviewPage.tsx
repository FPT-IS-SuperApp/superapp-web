import { ArrowLeft, Check } from "lucide-react";
import { type ReactNode, type Ref, useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link, useParams } from "react-router";
import { AppIcon, StatusBadge } from "../../badges";
import { formatTime, LoadError, Skeleton, useLoad } from "../../ui";
import { getLatestReportId, getReview } from "./api";
import { ChangesPanel } from "./ChangesPanel";
import { CodePanel, type Target } from "./CodePanel";
import { DecisionForm } from "./DecisionForm";
import { FindingItem } from "./FindingItem";
import { resolutionsFrom } from "./rules";
import type { Draft, Review, Severity } from "./types";

const BackToQueue = () => (
  <Link to="/review" className="-ml-1 inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-md px-1 text-soft hover:text-ink">
    <ArrowLeft className="size-4" aria-hidden />Quay lại
  </Link>
);

export function ReviewPage() {
  const { id = "" } = useParams();
  const [load, reload] = useLoad(useCallback(() => getReview(id), [id]));

  if (load.kind === "ready" && load.data) return <ReviewDetail key={load.data.id} review={load.data} onReload={reload} />;
  return (
    <div className="px-4 py-3 sm:px-6">
      <BackToQueue />
      <div className="mt-3">
        {load.kind === "loading" && <Skeleton rows={6} />}
        {load.kind === "error" && <LoadError what="gói cần duyệt" onRetry={reload} />}
        {load.kind === "ready" && <p className="border-y border-line py-8 text-soft">Gói này không còn chờ duyệt.</p>}
      </div>
    </div>
  );
}

const REPORT_CHECK_MS = 30_000;

/** Có báo cáo mới thì dấu và quyết định trên màn không còn hiệu lực (FR-7.14). */
function useIsStale({ id, reportId }: Review) {
  const [isStale, setIsStale] = useState(false);
  useEffect(() => {
    let current = true;
    const check = () =>
      getLatestReportId(id).then(
        (latest) => current && latest !== null && setIsStale(latest !== reportId),
        () => {}, // Mất mạng thì lần sau hỏi lại, API vẫn từ chối quyết định trên báo cáo cũ.
      );
    void check();
    const timer = setInterval(check, REPORT_CHECK_MS);
    return () => {
      current = false;
      clearInterval(timer);
    };
  }, [id, reportId]);
  return isStale;
}

const severityOrder: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
const shortLabel: Record<Severity, string> = { high: "Cao", medium: "TB", low: "Thấp" };
const severities: Severity[] = ["high", "medium", "low"];
const emptyDraft: Draft = { mark: null, reason: "", isLocked: false };

function ReviewDetail({ review, onReload }: { review: Review; onReload: () => void }) {
  const findings = [...review.findings].sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
  const [target, setTarget] = useState<Target>({ path: findings[0]?.file ?? review.files[0]?.path ?? "", line: findings[0]?.line ?? null });
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [readFiles, setReadFiles] = useState<string[]>([]);
  const isStale = useIsStale(review);
  const codeSection = useRef<HTMLElement>(null);
  const line = useRef<HTMLLIElement>(null);

  const resolutions = resolutionsFrom(drafts);
  const summary = severities
    .map((severity) => ({ severity, total: findings.filter((f) => f.severity === severity).length }))
    .filter(({ total }) => total > 0)
    .map(({ severity, total }) => `${total} ${shortLabel[severity]}`)
    .join(" · ");

  const show = (next: Target) => {
    flushSync(() => setTarget(next));
    if (line.current) line.current.scrollIntoView({ block: "center" });
    else codeSection.current?.scrollIntoView({ block: "start" });
  };

  return (
    <div className="flex flex-col lg:h-full">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2 sm:px-6">
        <BackToQueue />
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="min-w-0 text-base leading-6 font-semibold">{review.app}</h1>
          <span className="font-mono text-xs tabular-nums">{review.version}</span>
          <StatusBadge status="pending" />
        </div>
        <div role="status" className="empty:hidden sm:ml-auto">
          {isStale && (
            <p className="rounded-md bg-warn px-3 py-2 text-on-warn">
              Có báo cáo mới. <button type="button" onClick={onReload} className="font-semibold underline underline-offset-2">Tải lại trang</button>
            </p>
          )}
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)] lg:grid-rows-[minmax(0,1fr)]">
        <div className="relative divide-y divide-line lg:overflow-y-auto">
          <Section title="Thông tin">
            <div className="flex gap-4">
              <AppIcon name={review.icon} isLarge />
              <div className="min-w-0">
                <p className="font-semibold">
                  {review.app} <span className="font-mono text-xs font-normal tabular-nums">{review.version}</span>
                </p>
                <p className="text-soft">Đội {review.team}</p>
                <p className="mt-1">{review.description}</p>
                <p className="mt-2 text-xs text-soft">
                  <span className="font-mono wrap-anywhere">{review.code}</span>, {review.sizeKb.toLocaleString("vi-VN")} KB
                </p>
                <p className="text-xs text-soft">{review.submittedBy} nộp lúc {formatTime(review.submittedAt)}</p>
              </div>
            </div>
          </Section>
          <Section title={review.publishedVersion ? `So với bản đang phát hành (${review.publishedVersion} → ${review.version})` : "Bản đầu tiên, mọi quyền và domain đều mới"}>
            <ChangesPanel review={review} />
          </Section>
          <Section title="Đoạn mã đang xem" ref={codeSection}>
            <CodePanel review={review} target={target} lineRef={line} onOpen={(path) => setTarget({ path, line: null })} />
          </Section>
          <Section title="Phần AI chưa kiểm được">
            <UnreadFiles
              review={review}
              readFiles={readFiles}
              onRead={(path, isRead) => setReadFiles((all) => (isRead ? [...all, path] : all.filter((f) => f !== path)))}
              onOpen={(path) => show({ path, line: null })}
            />
          </Section>
          <Section title={`Lịch sử của đội ${review.team}`}>
            <TeamHistory review={review} />
          </Section>
        </div>

        <section aria-label="Phát hiện và quyết định" className="flex min-h-0 flex-col border-line max-lg:border-t lg:border-l">
          <div className="relative min-h-0 flex-1 lg:overflow-y-auto">
            <h2 className="px-4 pt-5 pb-1 text-base leading-6 font-semibold sm:px-5">Phát hiện{summary && ` (${summary})`}</h2>
            {findings.length === 0 && <p className="px-4 pb-5 sm:px-5">Quét mã và AI không tìm thấy vấn đề nào.</p>}
            <ul className="divide-y divide-line">
              {findings.map((finding) => (
                <FindingItem
                  key={finding.id}
                  finding={finding}
                  isCurrent={target.path === finding.file && target.line === finding.line}
                  isDone={finding.id in resolutions}
                  draft={finding.severity === "high" && !review.ownTeam ? drafts[finding.id] ?? emptyDraft : null}
                  onDraft={(draft) => setDrafts((all) => ({ ...all, [finding.id]: draft }))}
                  onOpen={() => show({ path: finding.file, line: finding.line })}
                />
              ))}
            </ul>
          </div>
          <div className="shrink-0 border-t border-line bg-surface px-4 py-4 max-lg:sticky max-lg:bottom-0 sm:px-5">
            {review.ownTeam ? (
              <p>Bạn thuộc đội {review.team} nên không duyệt được gói này. Người duyệt ở đội khác sẽ xử lý.</p>
            ) : isStale ? (
              <p>Các phát hiện trên màn thuộc báo cáo cũ. Tải lại trang để xử lý theo báo cáo mới.</p>
            ) : (
              <DecisionForm review={review} resolutions={resolutions} readFiles={readFiles} />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

const Section = ({ title, ref, children }: { title: string; ref?: Ref<HTMLElement>; children: ReactNode }) => (
  <section ref={ref} className="px-4 py-5 sm:px-6">
    <h2 className="mb-3 text-base leading-6 font-semibold">{title}</h2>
    {children}
  </section>
);

type UnreadProps = { review: Review; readFiles: string[]; onRead: (path: string, isRead: boolean) => void; onOpen: (path: string) => void };

function UnreadFiles({ review, readFiles, onRead, onOpen }: UnreadProps) {
  if (review.unreadFiles.length === 0) return <p>Không có file nào.</p>;
  return (
    <ul>
      {review.unreadFiles.map((path) => (
        <li key={path} className="flex flex-wrap items-center gap-x-4">
          {review.ownTeam ? <span className="font-mono text-xs wrap-anywhere">{path}</span> : (
            <label className="flex min-h-10 min-w-0 items-center gap-2.5">
              <span className="relative grid size-5 shrink-0 place-items-center">
                <input
                  type="checkbox"
                  checked={readFiles.includes(path)}
                  onChange={(event) => onRead(path, event.target.checked)}
                  className="peer absolute inset-0 cursor-pointer appearance-none rounded-md border border-outline bg-white checked:bg-outline"
                />
                <Check className="pointer-events-none relative size-4 text-on-ink opacity-0 peer-checked:opacity-100" aria-hidden />
              </span>
              <span>Đã tự đọc <span className="font-mono text-xs wrap-anywhere">{path}</span></span>
            </label>
          )}
          <button type="button" onClick={() => onOpen(path)} aria-label={`Xem mã ${path}`} className="min-h-10 text-xs text-soft underline underline-offset-2 hover:text-ink">Xem mã</button>
        </li>
      ))}
    </ul>
  );
}

const historyOrder = (status: string) => (status === "rejected" || status === "revoked" ? 0 : 1);

function TeamHistory({ review }: { review: Review }) {
  const rows = [...review.teamHistory].sort((a, b) => historyOrder(a.status) - historyOrder(b.status) || b.at.localeCompare(a.at));
  if (rows.length === 0) return <p>Đội này chưa có bản nào trước đó.</p>;
  return (
    <ul className="grid gap-4">
      {rows.map((row) => (
        <li key={`${row.app}-${row.version}`}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-mono text-xs tabular-nums">{row.version}</span>
            <StatusBadge status={row.status} />
            <span>{row.app}</span>
            <span className="text-xs text-soft tabular-nums sm:ml-auto">{formatTime(row.at)}</span>
          </div>
          {row.reason && <p className="mt-1 text-soft">{row.reason}</p>}
        </li>
      ))}
    </ul>
  );
}
