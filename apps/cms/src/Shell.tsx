import {
  BookOpen, ChartColumn, House, Inbox, LayoutGrid, LogOut, type LucideIcon, PanelLeftClose, PanelLeftOpen, Rocket, ScrollText, Users,
} from "lucide-react";
import { type ReactNode, useState, useSyncExternalStore } from "react";
import { Navigate, NavLink, Outlet, useLocation, useMatch, useNavigate } from "react-router";
import { type Role, roleLabel, rolesText } from "./features/people/types";
import { can, currentUser, signOut } from "./session";
import { PageTitle } from "./ui";

/** Mục có `isWide` ẩn dưới 1024px vì thanh trên cùng không đủ chỗ. Không ghi `roles` thì ai vào CMS cũng thấy. */
const links: { to: string; label: string; icon: LucideIcon; isWide: boolean; roles?: Role[] }[] = [
  { to: "/", label: "Tổng quan", icon: House, isWide: true },
  { to: "/review", label: "Danh sách chờ duyệt", icon: Inbox, isWide: false, roles: ["reviewer"] },
  { to: "/apps", label: "Mini-app & phiên bản", icon: LayoutGrid, isWide: false },
  { to: "/releases", label: "Phát hành & thu hồi", icon: Rocket, isWide: true, roles: ["admin"] },
  { to: "/stats", label: "Thống kê", icon: ChartColumn, isWide: true, roles: ["admin", "developer"] },
  { to: "/people", label: "Nhóm, đội, vai trò", icon: Users, isWide: true, roles: ["admin"] },
  { to: "/logs", label: "Nhật ký", icon: ScrollText, isWide: true, roles: ["admin"] },
  { to: "/docs", label: "Tài liệu", icon: BookOpen, isWide: true },
];

/** Chặn thật nằm ở API. Ở đây để không mở ra một trang chỉ toàn lỗi. */
export function Only({ roles, children }: { roles: Role[]; children: ReactNode }) {
  if (can(...roles)) return children;
  return (
    <div className="px-4 py-6 sm:px-10">
      <PageTitle>Bạn không mở được trang này</PageTitle>
      <p className="mt-2 text-soft">Trang này dành cho: {roles.map((role) => roleLabel[role].toLowerCase()).join(", ")}.</p>
    </div>
  );
}

const item = "flex h-10 items-center gap-2.5 rounded-lg px-3 whitespace-nowrap max-sm:px-2 max-sm:text-xs";

const wide = matchMedia("(min-width: 80rem)");
const onWideChange = (notify: () => void) => {
  wide.addEventListener("change", notify);
  return () => wide.removeEventListener("change", notify);
};

const STORAGE_KEY = "cms.sidebar";

/** Chưa chọn thì mở từ 1280px. Màn duyệt gói nhớ riêng và mặc định thu gọn, để nhường chỗ cho mã nguồn. */
function useSidebar() {
  const isReviewing = useMatch("/review/:id") !== null;
  const isWide = useSyncExternalStore(onWideChange, () => wide.matches);
  const [choice, setChoice] = useState(() => localStorage.getItem(STORAGE_KEY));
  const [isOpenInReview, setIsOpenInReview] = useState(false);
  const isOpen = isReviewing ? isOpenInReview : choice ? choice === "open" : isWide;
  const toggle = () => {
    if (isReviewing) return setIsOpenInReview(!isOpen);
    const next = isOpen ? "closed" : "open";
    localStorage.setItem(STORAGE_KEY, next);
    setChoice(next);
  };
  return { isOpen, toggle };
}

export function Shell() {
  const { isOpen, toggle } = useSidebar();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const user = currentUser();
  if (!user || user.roles.length === 0) return <Navigate to="/login" replace state={{ from: pathname + search }} />;
  const initials = user.name.split(" ").slice(-2).map((word) => word[0]).join("");
  const text = isOpen ? "" : "lg:sr-only";
  const label = isOpen ? "Thu gọn sidebar" : "Mở sidebar";
  const ToggleIcon = isOpen ? PanelLeftClose : PanelLeftOpen;
  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh lg:flex-row">
      <aside className={`relative flex shrink-0 items-center gap-3 border-line px-4 max-lg:h-14 max-lg:border-b lg:flex-col lg:items-stretch lg:border-r lg:px-2 lg:py-3 ${isOpen ? "lg:w-55" : "lg:w-14"}`}>
        <div className={`flex h-10 items-center gap-2.5 font-bold ${isOpen ? "lg:pl-1.5" : "lg:justify-center"}`}>
          <img src="/favicon.svg" alt="" className="size-7 shrink-0" />
          <span className={`whitespace-nowrap max-sm:sr-only ${text}`}>Mini Hub CMS</span>
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-expanded={isOpen}
          aria-controls="sidebar-nav"
          aria-label={label}
          title={label}
          className="absolute top-5 -right-3 z-20 grid size-6 place-items-center rounded-full border border-line bg-surface text-soft transition-colors duration-100 hover:bg-container hover:text-ink max-lg:hidden"
        >
          <ToggleIcon className="size-3.5" aria-hidden />
        </button>
        <nav id="sidebar-nav" aria-label="Chính" className="flex gap-1 max-lg:ml-auto lg:flex-1 lg:flex-col">
          {links.filter(({ roles }) => !roles || can(...roles)).map(({ to, label, icon: Icon, isWide }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              title={label}
              className={`${item} text-soft transition-colors duration-100 hover:bg-low hover:text-ink aria-[current=page]:bg-container aria-[current=page]:font-semibold aria-[current=page]:text-ink ${isWide ? "max-lg:hidden" : ""}`}
            >
              <Icon className="size-4 shrink-0 max-sm:hidden" aria-hidden />
              <span className={text}>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className={`flex items-center gap-2 max-lg:hidden ${isOpen ? "pl-1" : "flex-col"}`}>
          <span title={`${user.name}, ${rolesText(user.roles)}`} aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-on-accent">{initials}</span>
          <span className={`min-w-0 flex-1 text-xs text-soft ${text}`}>
            <span className="block">{rolesText(user.roles)}</span>
            <span className="block truncate text-sm font-semibold text-ink">{user.name}</span>
          </span>
          <button
            type="button"
            aria-label="Đăng xuất"
            title="Đăng xuất"
            onClick={() => {
              signOut();
              navigate("/login");
            }}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-soft transition-colors duration-100 hover:bg-low hover:text-ink"
          >
            <LogOut className="size-4" aria-hidden />
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 bg-surface lg:overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
