import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { currentUser, signIn } from "../../session";
import { people } from "../people/mock";
import { rolesText } from "../people/types";

const accounts = ["khoi", "giang", "chi", "bao", "thao", "an"].flatMap((id) => people.find((p) => p.id === id) ?? []);

/** Trang cần mở sau khi đăng nhập, do khung CMS gửi kèm. */
function pageAfter(state: unknown) {
  return typeof state === "object" && state !== null && "from" in state && typeof state.from === "string" ? state.from : "/";
}

// shortcut: chọn tài khoản mẫu thay cho mật khẩu. Khi có Keycloak, danh sách này thành một nút mở trang đăng nhập của Keycloak (task 2.1).
export function LoginPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [refused, setRefused] = useState("");
  const user = currentUser();
  if (user && user.roles.length > 0) return <Navigate to={pageAfter(state)} replace />;

  return (
    <main className="grid min-h-dvh place-items-center bg-page px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3">
          <img src="/favicon.svg" alt="" className="size-10" />
          <p className="text-base font-bold">Mini Hub CMS</p>
        </div>
        <h1 className="mt-6 text-[22px] leading-[30px] font-bold tracking-[-0.25px]">Đăng nhập</h1>
        <p className="mt-1 text-soft">Chọn một tài khoản mẫu. Mỗi vai trò thấy các trang khác nhau.</p>
        {refused && (
          <p role="alert" className="mt-4 rounded-lg bg-bad px-3 py-2.5 text-on-bad">
            {refused} chỉ có vai trò người dùng nên không vào được CMS. Chọn tài khoản khác, hoặc nhờ quản trị viên cấp vai trò.
          </p>
        )}
        <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {accounts.map((account) => (
            <li key={account.id}>
              <button
                type="button"
                onClick={() => {
                  if (account.roles.length === 0) return setRefused(account.name);
                  signIn(account.id);
                  navigate(pageAfter(state), { replace: true });
                }}
                className="flex w-full items-center gap-3 px-4 py-3 text-left -outline-offset-2 transition-colors duration-100 hover:bg-low"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{account.name}</span>
                  <span className="block text-xs text-soft">{rolesText(account.roles)}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-soft" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
