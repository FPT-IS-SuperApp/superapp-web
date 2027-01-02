import type { ReactNode } from "react";
import { type VersionStatus, StatusBadge } from "../../badges";
import { PageTitle } from "../../ui";

const sections = [
  { id: "quy-trinh", title: "Quy trình", body: <Process /> },
  { id: "goi", title: "Cấu trúc gói", body: <PackageLayout /> },
  { id: "manifest", title: "manifest.json", body: <Manifest /> },
  { id: "quyen", title: "Quyền", body: <Permissions /> },
  { id: "sdk", title: "SDK", body: <Sdk /> },
  { id: "phat-hien", title: "Phát hiện khi duyệt", body: <Findings /> },
  { id: "trang-thai", title: "Trạng thái phiên bản", body: <Statuses /> },
];

export function DocsPage() {
  return (
    <div className="mx-auto max-w-[100rem] px-4 py-6 sm:px-10">
      <PageTitle>Tài liệu</PageTitle>
      <div className="mt-4 grid gap-x-16 lg:grid-cols-[12rem_minmax(0,52rem)]">
        <nav aria-label="Mục trong trang" className="max-lg:hidden">
          <ul className="sticky top-6 grid gap-0.5">
            {sections.map(({ id, title }) => (
              <li key={id}><a href={`#${id}`} className="flex min-h-9 items-center rounded-md px-3 text-soft hover:bg-low hover:text-ink">{title}</a></li>
            ))}
          </ul>
        </nav>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-12 pb-16">
          {sections.map(({ id, title, body }) => (
            <section key={id} aria-labelledby={id} className="grid grid-cols-[minmax(0,1fr)] gap-3">
              <h2 id={id} className="scroll-mt-6 border-b border-outline pb-2 text-lg leading-7 font-semibold">{title}</h2>
              {body}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

const Code = ({ children }: { children: string }) => (
  <pre className="overflow-x-auto rounded-md bg-container p-4 font-mono text-xs leading-5">{children}</pre>
);
const Mono = ({ children }: { children: string }) => <code className="font-mono text-xs">{children}</code>;

const Table = ({ head, rows }: { head: string[]; rows: ReactNode[][] }) => (
  <div className="overflow-x-auto">
    <table className="w-full border-y border-line text-left">
      <thead className="text-xs text-soft">
        <tr className="h-10">{head.map((cell) => <th key={cell} scope="col" className="px-3 font-semibold whitespace-nowrap">{cell}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-t border-line align-top">
            {row.map((cell, j) => <td key={j} className={`px-3 py-2.5 ${j === 0 ? "whitespace-nowrap" : ""}`}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

function Process() {
  return (
    <ol className="grid list-decimal gap-2 pl-5 marker:text-soft">
      <li>Đội phát triển đăng ký mini-app với mã, tên, mô tả và biểu tượng. Mã không đổi được sau này.</li>
      <li>Đội phát triển tải gói <Mono>.zip</Mono> lên. Mỗi mini-app chỉ có một bản chờ tại một thời điểm.</li>
      <li>Hệ thống kiểm tra gói. Gói sai cấu trúc thành "Không hợp lệ", gói đạt chuyển sang "Chờ duyệt".</li>
      <li>Người duyệt đọc thay đổi, xử lý các phát hiện, rồi duyệt hoặc từ chối kèm lý do. Không ai duyệt gói của đội mình.</li>
      <li>Quản trị viên phát hành bản đã duyệt cho một hoặc nhiều nhóm người dùng.</li>
      <li>Bản có sự cố thì quản trị viên thu hồi kèm lý do. Bản đã thu hồi không phát hành lại được.</li>
    </ol>
  );
}

function PackageLayout() {
  return (
    <>
      <Code>{`hoan-ung-1.0.0.zip
├── manifest.json
├── index.html
└── assets/
    ├── app.js
    └── style.css`}</Code>
      <ul className="grid list-disc gap-1 pl-5 marker:text-soft">
        <li><Mono>manifest.json</Mono> nằm ở thư mục gốc của gói.</li>
        <li>File zip tối đa 20 MB, giải nén ra tối đa 100 MB và 2.000 file.</li>
        <li>Chỉ nhận file văn bản, ảnh, phông chữ, âm thanh và video.</li>
        <li>Mọi mã chạy phải nằm trong gói. Không tải thêm mã từ bên ngoài.</li>
        <li>Viết bằng React, Vue hay JavaScript thuần đều được. Tắt minify khi build, cả với thư viện. Mỗi file còn minify là một phát hiện mức Cao.</li>
      </ul>
    </>
  );
}

function Manifest() {
  return (
    <>
      <Code>{`{
  "id": "vn.fpt.demo.expense",
  "name": "Hoàn ứng chi phí",
  "version": "1.0.0",
  "entry": "index.html",
  "minHostVersion": "1.0.0",
  "permissions": [
    { "name": "camera", "reason": "Chụp hoá đơn để đính kèm đơn hoàn ứng" }
  ],
  "domains": ["api.example.vn"]
}`}</Code>
      <Table
        head={["Trường", "Ý nghĩa"]}
        rows={[
          [<Mono>id</Mono>, "Mã mini-app, trùng với mã đã đăng ký."],
          [<Mono>name</Mono>, "Tên mini-app."],
          [<Mono>version</Mono>, "Ba số, ví dụ 1.2.0. Trùng với số nhập khi tải gói, lớn hơn mọi bản từng được duyệt."],
          [<Mono>entry</Mono>, "File HTML mở đầu tiên."],
          [<Mono>minHostVersion</Mono>, "Phiên bản app Mini Hub thấp nhất chạy được mini-app."],
          [<Mono>permissions</Mono>, "Quyền cần dùng. Mỗi quyền kèm lý do, người dùng đọc lý do này khi được hỏi."],
          [<Mono>domains</Mono>, "Địa chỉ máy chủ mini-app gọi tới. Địa chỉ không khai thì bị chặn."],
        ]}
      />
    </>
  );
}

function Permissions() {
  return (
    <>
      <p>Người dùng được hỏi ở lần đầu mini-app dùng tới từng quyền.</p>
      <Table
        head={["Quyền", "Cho phép"]}
        rows={[
          [<Mono>user.profile</Mono>, "Đọc mã, tên hiển thị và nhóm của người dùng."],
          [<Mono>camera</Mono>, "Chụp ảnh bằng camera."],
          [<Mono>notification</Mono>, "Gửi thông báo tới người dùng."],
        ]}
      />
    </>
  );
}

function Sdk() {
  return (
    <>
      <p className="rounded-lg bg-warn px-3 py-2.5 text-on-warn">SDK chưa phát hành. Tên hàm dưới đây là bản nháp và có thể đổi.</p>
      <Code>{`// Cần quyền user.profile
const user = await superapp.user.getProfile();
console.log(user.id, user.name, user.groups);

// Cần quyền camera
try {
  const photo = await superapp.camera.takePhoto({ quality: 80 });
  preview.src = photo.dataUrl;
} catch (error) {
  message.textContent = "Chưa chụp được ảnh. Bạn có thể chọn ảnh có sẵn.";
}`}</Code>
      <h3 className="mt-2 font-semibold">Lỗi SDK trả về</h3>
      <Table
        head={["Lỗi", "Khi nào"]}
        rows={[
          ["Chưa khai quyền", "manifest.json không có quyền này."],
          ["Bị từ chối quyền", "Người dùng đã chọn không cho phép."],
          ["Chưa có lựa chọn", "Người dùng đóng hộp hỏi mà chưa chọn."],
          ["Chưa lưu được lựa chọn", "Người dùng đã chọn nhưng app không lưu được."],
          ["Hệ điều hành từ chối", "Điện thoại đang chặn quyền của app Mini Hub."],
          ["Không ở nền trước", "Mini-app gọi khi người dùng đang ở màn khác."],
          ["Người dùng huỷ", "Người dùng đóng camera mà không chụp."],
        ]}
      />
    </>
  );
}

function Findings() {
  return (
    <>
      <p>Phát hiện mức Cao phải được xử lý hết thì người duyệt mới duyệt được.</p>
      <Table
        head={["Mức", "Phát hiện", "Cách sửa"]}
        rows={[
          ["Cao", "Khoá hoặc mật khẩu nằm trong mã", "Thu hồi khoá đó, chuyển sang giữ ở máy chủ."],
          ["Cao", "Mã bị làm rối, không đọc được", "Nộp mã đọc được."],
          ["Cao", "Tải mã từ bên ngoài", "Đưa mã vào trong gói."],
          ["Cao", "Đi vòng qua SDK", "Chỉ gọi tính năng của app qua SDK."],
          ["Cao", "Lộ dữ liệu người dùng", "Bỏ dữ liệu cá nhân khỏi nhật ký và địa chỉ trang."],
          ["Trung bình", "Gửi dữ liệu người dùng ra ngoài", "Chỉ gửi phần cần thiết tới domain đã khai."],
          ["Trung bình", "Dùng quyền chưa khai, hoặc khai quyền không dùng", "Sửa permissions cho khớp với mã."],
          ["Trung bình", "Gọi domain chưa khai, hoặc địa chỉ không rõ", "Khai đủ trong domains, bỏ địa chỉ lạ."],
          ["Thấp", "File quá lớn", "Nén ảnh, bỏ file không dùng."],
        ]}
      />
    </>
  );
}

const statusNotes: [VersionStatus, string][] = [
  ["checking", "Hệ thống đang kiểm tra gói."],
  ["check_failed", "Hệ thống chưa kiểm tra xong vì sự cố."],
  ["invalid", "Gói sai cấu trúc hoặc sai manifest. Sửa rồi tải bản mới."],
  ["pending", "Chờ người duyệt quyết định."],
  ["withdrawn", "Đội phát triển đã rút gói trước khi được duyệt."],
  ["rejected", "Người duyệt từ chối, lý do nằm ở trang mini-app."],
  ["approved", "Đã duyệt, chưa phát hành hoặc đã có bản khác thay."],
  ["published", "Người dùng trong các nhóm được chọn đang dùng bản này."],
  ["revoked", "Đã thu hồi, không phát hành lại được."],
];

function Statuses() {
  return <Table head={["Trạng thái", "Ý nghĩa"]} rows={statusNotes.map(([status, note]) => [<StatusBadge status={status} />, note])} />;
}
