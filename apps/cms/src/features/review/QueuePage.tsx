import { X } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { AppIcon, StatusBadge } from "../../badges";
import { SearchField, selectStyle } from "../../fields";
import { Button, formatTime, LoadError, Notice, PageTitle, plain, Skeleton, useLoad } from "../../ui";
import { listQueue } from "./api";
import { highFindings } from "./rules";
import type { Review, Severity } from "./types";

const count = (review: Review, severity: Severity) => review.findings.filter((f) => f.severity === severity).length;

export function QueuePage() {
  const [load, reload] = useLoad(listQueue);
  return (
    <div className="mx-auto max-w-[100rem] px-4 py-6 sm:px-10">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <PageTitle>Danh sách chờ duyệt</PageTitle>
        <Link to="/history" className="inline-flex min-h-10 items-center text-soft underline underline-offset-2 hover:text-ink">Đã xử lý</Link>
      </div>
      <Notice />
      <div className="mt-4">
        {load.kind === "loading" && <Skeleton rows={5} />}
        {load.kind === "error" && <LoadError what="danh sách chờ duyệt" onRetry={reload} />}
        {load.kind === "ready" && load.data.length === 0 && (
          <p className="border-y border-line py-8 text-soft">Chưa có gói nào chờ duyệt.</p>
        )}
        {load.kind === "ready" && load.data.length > 0 && <Queue reviews={load.data} />}
      </div>
    </div>
  );
}

const sorts = {
  newest: { label: "Mới nhất", compare: (a: Review, b: Review) => b.submittedAt.localeCompare(a.submittedAt) },
  oldest: { label: "Chờ lâu nhất", compare: (a: Review, b: Review) => a.submittedAt.localeCompare(b.submittedAt) },
  high: { label: "Nhiều mức Cao", compare: (a: Review, b: Review) => count(b, "high") - count(a, "high") || a.submittedAt.localeCompare(b.submittedAt) },
};
type Sort = keyof typeof sorts;
const sortIds: Sort[] = ["newest", "oldest", "high"];

function Queue({ reviews }: { reviews: Review[] }) {
  const [query, setQuery] = useState("");
  const [team, setTeam] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [params, setParams] = useSearchParams();
  const isHighOnly = params.get("level") === "high";
  const teams = [...new Set(reviews.map((review) => review.team))].sort((a, b) => a.localeCompare(b, "vi"));
  const shown = reviews
    .filter((review) => plain(`${review.app} ${review.team}`).includes(plain(query.trim())) && (!team || review.team === team) && (!isHighOnly || highFindings(review).length > 0))
    .sort(sorts[sort].compare);
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <SearchField label="Tìm mini-app hoặc đội" placeholder="Tìm mini-app, đội..." value={query} onChange={setQuery} />
        <select aria-label="Lọc theo đội" value={team} onChange={(event) => setTeam(event.target.value)} className={selectStyle}>
          <option value="">Tất cả đội</option>
          {teams.map((name) => <option key={name}>{name}</option>)}
        </select>
        <select
          aria-label="Sắp xếp"
          value={sort}
          onChange={(event) => setSort(sortIds.find((id) => id === event.target.value) ?? "newest")}
          className={selectStyle}
        >
          {sortIds.map((id) => <option key={id} value={id}>Sắp xếp: {sorts[id].label}</option>)}
        </select>
        {isHighOnly && (
          <Button onClick={() => setParams({}, { replace: true })}>Có Cao hoặc bí mật<X className="size-4" role="img" aria-label="Bỏ lọc" /></Button>
        )}
      </div>
      <p role="status" className="sr-only">{shown.length} gói</p>
      {shown.length === 0 ? (
        <p className="mt-3 border-y border-line py-8 text-soft">Không có gói nào khớp. Đổi từ khoá hoặc đội.</p>
      ) : (
        <QueueTable reviews={shown} />
      )}
    </>
  );
}

function QueueTable({ reviews }: { reviews: Review[] }) {
  return (
    <table className="mt-3 w-full border-y border-line text-left md:table-fixed">
      <thead className="text-xs text-soft max-md:sr-only">
        <tr className="h-10 [&>th]:px-3 [&>th]:font-semibold [&>th]:whitespace-nowrap">
          <th scope="col">Mini-app & Phiên bản</th>
          <th scope="col" className="w-32 max-lg:hidden">Đội</th>
          <th scope="col" className="w-34 max-lg:hidden">Trạng thái</th>
          <th scope="col" className="w-32">Cao/TB/Thấp</th>
          <th scope="col" className="w-32">AI chưa kiểm</th>
          <th scope="col" className="w-40">Nộp lúc</th>
        </tr>
      </thead>
      <tbody>{reviews.map((review) => <QueueRow key={review.id} review={review} />)}</tbody>
    </table>
  );
}

function QueueRow({ review }: { review: Review }) {
  const own = review.ownTeam && <span className="text-xs text-soft">Gói của đội bạn</span>;
  return (
    <tr className="relative border-t border-line transition-colors duration-100 hover:bg-low has-[a:focus-visible]:bg-low [&>td]:px-3 [&>td]:py-3">
      <td className="max-md:w-full max-md:max-w-0">
        <div className="flex items-center gap-3 max-md:items-start">
          <AppIcon name={review.icon} />
          <div className="min-w-0">
            <Link to={`/review/${review.id}`} title={review.app} className="block truncate font-semibold -outline-offset-2 after:absolute after:inset-0">{review.app}</Link>
            <p className="font-mono text-xs leading-[18px] text-soft tabular-nums">{review.version}</p>
            <p className="truncate text-xs text-soft lg:hidden">Đội {review.team}{review.ownTeam && ", đội của bạn"}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs md:hidden">
              <Counts review={review} />
              <span>{review.unreadFiles.length} file AI chưa kiểm</span>
              <span className="text-soft tabular-nums">{formatTime(review.submittedAt)}</span>
            </div>
          </div>
        </div>
      </td>
      <td className="max-lg:hidden"><span className="block">{review.team}</span>{own}</td>
      <td className="max-lg:hidden"><StatusBadge status="pending" /></td>
      <td className="max-md:hidden"><Counts review={review} /></td>
      <td className="tabular-nums max-md:hidden">{review.unreadFiles.length} file</td>
      <td className="whitespace-nowrap tabular-nums max-md:hidden">{formatTime(review.submittedAt)}</td>
    </tr>
  );
}

function Counts({ review }: { review: Review }) {
  const [high, medium, low] = [count(review, "high"), count(review, "medium"), count(review, "low")];
  return (
    <span className="whitespace-nowrap tabular-nums">
      <span className="sr-only">{high} cao, {medium} trung bình, {low} thấp</span>
      <span aria-hidden className="inline-flex items-center gap-1.5">
        <span className={`min-w-6 rounded-md px-1.5 py-0.5 text-center ${high > 0 ? "bg-bad font-semibold text-on-bad" : ""}`}>{high}</span>
        <span>/</span><span>{medium}</span><span>/</span><span>{low}</span>
      </span>
    </span>
  );
}
