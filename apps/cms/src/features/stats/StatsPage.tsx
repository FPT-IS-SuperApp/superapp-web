import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { selectStyle } from "../../fields";
import { formatTime, LoadError, PageTitle, Panel, Skeleton, useLoad } from "../../ui";
import { getStats, type StatsData } from "./api";
import { axisTop, type ErrorEvent, summarize } from "./rules";

const ranges = [
  { days: 1, label: "Hôm nay" },
  { days: 7, label: "7 ngày qua" },
  { days: 30, label: "30 ngày qua" },
];
const count = new Intl.NumberFormat("vi-VN");

export function StatsPage() {
  const [load, reload] = useLoad(getStats);
  return (
    <div className="bg-page lg:min-h-full">
      <div className="mx-auto max-w-[100rem] px-4 py-6 sm:px-10">
        <PageTitle>Thống kê</PageTitle>
        <div className="mt-4">
          {load.kind === "loading" && <Skeleton rows={6} />}
          {load.kind === "error" && <LoadError what="thống kê" onRetry={reload} />}
          {load.kind === "ready" && load.data.apps.length === 0 && <p className="text-soft">Chưa có mini-app nào.</p>}
          {load.kind === "ready" && load.data.apps.length > 0 && <Content data={load.data} />}
        </div>
      </div>
    </div>
  );
}

function Content({ data }: { data: StatsData }) {
  const [code, setCode] = useState("");
  const [version, setVersion] = useState("");
  const [days, setDays] = useState(7);
  const app = data.apps.find((item) => item.code === code);
  const { byDay, total, errors } = summarize(data, { code, version, days });
  const isEmpty = total === 0 && errors.length === 0;
  const range = ranges.find((item) => item.days === days)!.label;
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Lọc theo mini-app"
          value={code}
          onChange={(event) => {
            setCode(event.target.value);
            setVersion("");
          }}
          className={`${selectStyle} w-72`}
        >
          <option value="">Mọi mini-app</option>
          {data.apps.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}
        </select>
        {app && app.versions.length > 0 && (
          <select aria-label="Lọc theo phiên bản" value={version} onChange={(event) => setVersion(event.target.value)} className={selectStyle}>
            <option value="">Mọi phiên bản</option>
            {app.versions.map((number) => <option key={number}>{number}</option>)}
          </select>
        )}
        <select aria-label="Khoảng thời gian" value={days} onChange={(event) => setDays(Number(event.target.value))} className={selectStyle}>
          {ranges.map((item) => <option key={item.days} value={item.days}>{item.label}</option>)}
        </select>
      </div>

      <div className="mt-6 grid gap-8">
        {isEmpty ? (
          <Panel title="Lượt mở"><p className="py-6 text-soft">Chưa có dữ liệu.</p></Panel>
        ) : (
          <>
            <Panel title="Lượt mở">
              <p className="mt-4 text-soft"><span className="mr-2 text-[28px] leading-9 font-bold text-ink">{count.format(total)}</span>{range.toLowerCase()}</p>
              {days > 1 && <OpensChart byDay={byDay} />}
            </Panel>
            <Panel title={`Lỗi (${errors.length})`}>
              {errors.length === 0 && <p className="py-4 text-soft">Không có lỗi nào trong khoảng này.</p>}
              <ul className="divide-y divide-line">
                {errors.map((error) => <ErrorItem key={error.id} error={error} appName={data.apps.find((item) => item.code === error.code)?.name ?? error.code} />)}
              </ul>
            </Panel>
          </>
        )}
      </div>
    </>
  );
}

const shortDay = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`;
const weekdays = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
const weekday = (day: string) => weekdays[new Date(`${day}T12:00`).getDay()];

function OpensChart({ byDay }: { byDay: { day: string; opens: number }[] }) {
  const top = axisTop(Math.max(...byDay.map((item) => item.opens)));
  const labelEvery = Math.ceil(byDay.length / 8);
  return (
    <>
      <div aria-hidden className="mt-4 grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 text-xs text-soft tabular-nums">
        <div className="relative h-52 text-right">
          {[top, top / 2, 0].map((value, i) => <span key={value} className="absolute right-0 -translate-y-1/2" style={{ top: `${i * 50}%` }}>{count.format(value)}</span>)}
        </div>
        <div className="relative flex h-52 border-b border-outline">
          <span className="absolute inset-x-0 top-0 border-t border-line" />
          <span className="absolute inset-x-0 top-1/2 border-t border-line" />
          {byDay.map(({ day, opens }, i) => (
            <div key={day} className="group relative flex h-full flex-1 items-end justify-center">
              <span className="w-[calc(100%-2px)] max-w-6 rounded-t bg-accent group-hover:bg-outline" style={{ height: `${(opens / top) * 100}%` }} />
              <span
                className={`pointer-events-none absolute z-10 hidden rounded-md bg-ink px-2.5 py-1.5 whitespace-nowrap text-on-ink group-hover:block ${i < byDay.length / 2 ? "left-0" : "right-0"}`}
                style={{ bottom: `min(calc(${(opens / top) * 100}% + 6px), calc(100% - 2.75rem))` }}
              >
                <span className="block font-semibold">{count.format(opens)} lượt mở</span>
                {weekday(day)}, {shortDay(day)}
              </span>
            </div>
          ))}
        </div>
        <div className="col-start-2 mt-1.5 flex">
          {byDay.map(({ day }, i) => (
            <span key={day} className="relative h-4 flex-1">
              {(byDay.length - 1 - i) % labelEvery === 0 && <span className="absolute left-1/2 -translate-x-1/2">{shortDay(day)}</span>}
            </span>
          ))}
        </div>
      </div>
      <details className="mt-3">
        <summary className="w-fit text-soft underline underline-offset-2 hover:text-ink">Xem dạng bảng</summary>
        <table className="mt-2 w-full max-w-sm text-left tabular-nums">
          <thead className="text-xs text-soft">
            <tr className="h-8 border-b border-line"><th scope="col" className="font-semibold">Ngày</th><th scope="col" className="text-right font-semibold">Lượt mở</th></tr>
          </thead>
          <tbody>
            {[...byDay].reverse().map(({ day, opens }) => (
              <tr key={day} className="h-8 border-line not-first:border-t"><td>{weekday(day)}, {shortDay(day)}</td><td className="text-right">{count.format(opens)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}

const ErrorItem = ({ error, appName }: { error: ErrorEvent; appName: string }) => (
  <li>
    <details className="group">
      <summary className="grid list-none grid-cols-[1rem_8rem_minmax(0,1fr)_minmax(0,18rem)_9.5rem] items-center gap-4 px-3 py-3 -outline-offset-2 transition-colors duration-100 hover:bg-low max-lg:grid-cols-[1rem_minmax(0,1fr)]">
        <ChevronRight className="size-4 text-soft transition-transform duration-100 group-open:rotate-90" aria-hidden />
        <span className="text-soft max-lg:col-start-2">{error.type}</span>
        <span className="font-semibold wrap-anywhere max-lg:col-start-2">{error.message}</span>
        <span className="max-lg:col-start-2">{appName} <span className="whitespace-nowrap text-soft tabular-nums">{error.version}</span></span>
        <span className="whitespace-nowrap text-soft tabular-nums max-lg:col-start-2">{formatTime(error.at)}</span>
      </summary>
      <pre className="mr-3 mb-3 ml-11 overflow-x-auto rounded-md bg-container p-3 font-mono text-xs leading-5">{error.detail}</pre>
    </details>
  </li>
);
