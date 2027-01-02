import { ArrowLeft, CircleCheck } from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router";

const variants = {
  primary: "bg-ink text-on-ink enabled:hover:bg-ink-hover",
  outline: "border border-outline bg-surface enabled:hover:bg-low",
  ghost: "text-soft enabled:hover:bg-low enabled:hover:text-ink",
};

const buttonBase = "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 leading-tight font-semibold transition-colors duration-100";

export const ButtonLink = ({ className = "", ...props }: ComponentProps<typeof Link>) => (
  <Link className={`${buttonBase} bg-ink text-on-ink hover:bg-ink-hover ${className}`} {...props} />
);

export function Button({ variant = "outline", className = "", ...props }: ComponentProps<"button"> & { variant?: keyof typeof variants }) {
  return (
    <button
      type="button"
      className={`${buttonBase} disabled:cursor-not-allowed disabled:border-transparent disabled:bg-container disabled:text-outline ${variants[variant]} ${className}`}
      {...props}
    />
  );
}

type Load<T> = { kind: "loading" } | { kind: "error" } | { kind: "ready"; data: T };

/** `fetcher` phải giữ nguyên giữa các lần vẽ (hàm ngoài component hoặc useCallback). */
export function useLoad<T>(fetcher: () => Promise<T>): [Load<T>, () => void] {
  const [load, setLoad] = useState<Load<T>>({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    setLoad({ kind: "loading" });
    fetcher().then(
      (data) => current && setLoad({ kind: "ready", data }),
      () => current && setLoad({ kind: "error" }),
    );
    return () => {
      current = false;
    };
  }, [fetcher, attempt]);
  return [load, useCallback(() => setAttempt((n) => n + 1), [])];
}

export function LoadError({ what, onRetry }: { what: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-4 py-8">
      <p>Không tải được {what}. Kiểm tra kết nối rồi thử lại.</p>
      <Button onClick={onRetry}>Thử lại</Button>
    </div>
  );
}

export function Skeleton({ rows }: { rows: number }) {
  return (
    <div role="status" className="divide-y divide-line border-y border-line bg-surface">
      <span className="sr-only">Đang tải</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex h-16 items-center gap-3 px-3 motion-safe:animate-pulse">
          <span className="size-9 rounded-lg bg-container" />
          <span className="h-3 w-48 rounded bg-container" />
          <span className="ml-auto h-3 w-24 rounded bg-container" />
        </div>
      ))}
    </div>
  );
}

/** Câu báo kết quả mà màn trước gửi kèm khi chuyển trang. */
export function Notice() {
  const state: unknown = useLocation().state;
  if (typeof state !== "string") return null;
  return (
    <p role="status" className="mt-4 flex items-center gap-2 rounded-lg bg-ok px-3 py-2.5 text-on-ok">
      <CircleCheck className="size-4 shrink-0" aria-hidden />
      {state}
    </p>
  );
}

export const PageTitle = ({ children }: { children: string }) => (
  <h1 className="text-[22px] leading-[30px] font-bold tracking-[-0.25px]">{children}</h1>
);

/** Khối phẳng trên nền `page`, dùng khi một trang có nhiều phần. Không lồng vào nhau. */
export const Panel = ({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) => (
  <section className="rounded-lg border border-line bg-surface px-4 pt-3 pb-4">
    <div className="flex min-h-10 items-center justify-between gap-4 border-b border-outline pb-2">
      <h2 className="text-base leading-6 font-semibold">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

type PageHeaderProps = { back: { to: string; label: string }; icon?: ReactNode; title: string; children: ReactNode };

/** Đầu trang của màn con: đường quay lại, rồi biểu tượng, tên và mô tả. */
export const PageHeader = ({ back, icon, title, children }: PageHeaderProps) => (
  <header>
    <Link to={back.to} className="-ml-1 inline-flex min-h-10 items-center gap-1.5 rounded-md px-1 text-soft hover:text-ink">
      <ArrowLeft className="size-4" aria-hidden />
      {back.label}
    </Link>
    <div className="mt-1 flex items-start gap-4">
      {icon}
      <div className="min-w-0">
        <PageTitle>{title}</PageTitle>
        <div className="mt-0.5 max-w-[65ch] text-soft">{children}</div>
      </div>
    </div>
  </header>
);

const dateTime = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });
export const formatTime = (iso: string) => dateTime.format(new Date(iso));

export function formatWait(iso: string) {
  const minutes = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 60_000));
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours} giờ` : `${Math.floor(hours / 24)} ngày`;
}

/** Bỏ dấu để gõ "nghi phep" vẫn ra "Nghỉ phép". */
export const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();
