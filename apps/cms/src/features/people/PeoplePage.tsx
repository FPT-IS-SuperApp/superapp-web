import { Check } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { SearchField, selectStyle, TextField } from "../../fields";
import { me } from "../../session";
import { Button, LoadError, PageTitle, Panel, plain, Skeleton, useLoad } from "../../ui";
import { createCollection, getPeople, kindLabel, type People, removeCollection, renameCollection, type Result, setMember, setRole } from "./api";
import { type Collection, type Kind, type Role, roleLabel } from "./types";

const tabs = [
  { id: "group", label: "Nhóm người dùng" },
  { id: "team", label: "Đội phát triển" },
  { id: "roles", label: "Vai trò" },
] as const;

export function PeoplePage() {
  const [load, reload] = useLoad(getPeople);
  const [params] = useSearchParams();
  const tab = tabs.find(({ id }) => id === params.get("tab"))?.id ?? "group";
  return (
    <div className="bg-page lg:min-h-full">
      <div className="mx-auto max-w-[100rem] px-4 py-6 sm:px-10">
        <PageTitle>Nhóm, đội, vai trò</PageTitle>
        <nav aria-label="Phần quản trị" className="mt-3 flex gap-6 border-b border-line">
          {tabs.map(({ id, label }) => (
            <Link
              key={id}
              to={`?tab=${id}`}
              replace
              aria-current={tab === id ? "page" : undefined}
              className="-mb-px flex min-h-10 items-center border-b-2 border-transparent text-soft hover:text-ink aria-[current=page]:border-ink aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-6">
          {load.kind === "loading" && <Skeleton rows={5} />}
          {load.kind === "error" && <LoadError what="nhóm, đội và vai trò" onRetry={reload} />}
          {load.kind === "ready" && <Content key={tab} initial={load.data} tab={tab} onReload={reload} />}
        </div>
      </div>
    </div>
  );
}

/** Gửi một thay đổi rồi lấy lại dữ liệu. Trả về true khi máy chủ nhận. */
type Run = (change: () => Promise<Result>) => Promise<boolean>;

function Content({ initial, tab, onReload }: { initial: People; tab: Kind | "roles"; onReload: () => void }) {
  const [data, setData] = useState(initial);
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const run: Run = async (change) => {
    setError("");
    setIsBusy(true);
    try {
      const result = await change();
      if (!result.ok) setError(result.message);
      setData(await getPeople());
      return result.ok;
    } catch {
      setError("Chưa lưu được. Kiểm tra kết nối rồi thử lại.");
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  if (data.people.length === 0) {
    return <p className="text-soft">Chưa có ai trong hệ thống. <button type="button" onClick={onReload} className="text-ink underline underline-offset-2">Tải lại</button></p>;
  }
  return (
    <>
      {error && <p role="alert" className="mb-4 rounded-lg bg-bad px-3 py-2.5 text-on-bad">{error}</p>}
      <fieldset disabled={isBusy}>
        {tab === "roles" ? <Roles data={data} run={run} /> : <Collections kind={tab} data={data} run={run} />}
      </fieldset>
    </>
  );
}

function Collections({ kind, data, run }: { kind: Kind; data: People; run: Run }) {
  const items = data[kind];
  const [selectedId, setSelectedId] = useState(items[0]?.id);
  const [name, setName] = useState("");
  const selected = items.find((item) => item.id === selectedId) ?? items[0];
  const label = kindLabel[kind].toLowerCase();
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,38fr)_minmax(0,62fr)]">
      <Panel title={tabs.find((tab) => tab.id === kind)!.label}>
        {items.length === 0 && <p className="py-4 text-soft">Chưa có {label} nào.</p>}
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-current={item === selected || undefined}
                onClick={() => setSelectedId(item.id)}
                className="flex min-h-11 w-full items-center justify-between gap-4 px-3 py-2 text-left -outline-offset-2 transition-colors duration-100 hover:bg-low aria-[current=true]:bg-container aria-[current=true]:font-semibold"
              >
                <span className="min-w-0 wrap-anywhere">{item.name}</span>
                <span className="shrink-0 text-xs font-normal text-soft tabular-nums">{item.memberIds.length} người</span>
              </button>
            </li>
          ))}
        </ul>
        <form
          className="mt-4 flex items-end gap-2 border-t border-line pt-4"
          onSubmit={async (event) => {
            event.preventDefault();
            if (await run(() => createCollection(kind, name))) setName("");
          }}
        >
          <label className="min-w-0 flex-1">
            <span className="font-semibold">Tạo {label} mới</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder={`Tên ${label}`} className="mt-1 h-10 w-full rounded-md border border-outline bg-white px-3 placeholder:text-outline" />
          </label>
          <Button type="submit">Tạo</Button>
        </form>
      </Panel>
      {selected && <CollectionPanel key={selected.id} kind={kind} item={selected} people={data.people} run={run} />}
    </div>
  );
}

function CollectionPanel({ kind, item, people, run }: { kind: Kind; item: Collection; people: People["people"]; run: Run }) {
  const [name, setName] = useState(item.name);
  const [adding, setAdding] = useState("");
  const [isRemoving, setIsRemoving] = useState(false);
  const label = kindLabel[kind].toLowerCase();
  const members = people.filter((person) => item.memberIds.includes(person.id));
  const others = people.filter((person) => !item.memberIds.includes(person.id));
  const isLocked = (id: string) => kind === "team" && id === me().id;
  return (
    <Panel title={item.name}>
      <form className="mt-4 flex items-end gap-2" onSubmit={(event) => { event.preventDefault(); void run(() => renameCollection(kind, item.id, name)); }}>
        <div className="w-full max-w-sm"><TextField label={`Tên ${label}`} hint="" error="" value={name} onChange={setName} /></div>
        {name.trim() !== item.name && <Button type="submit" className="mb-1">Lưu tên</Button>}
      </form>

      <h3 className="mt-4 font-semibold">Thành viên</h3>
      {members.length === 0 && <p className="mt-1 text-soft">Chưa có ai.</p>}
      <ul className="mt-2 divide-y divide-line border-y border-line empty:hidden">
        {members.map((person) => (
          <li key={person.id} className="flex min-h-12 items-center gap-4 px-3">
            <span className="min-w-0 flex-1">{person.name} <span className="ml-1 text-xs text-soft">{person.email}</span></span>
            {isLocked(person.id) ? (
              <span className="text-xs text-soft">Không tự bớt mình được</span>
            ) : (
              <Button variant="ghost" aria-label={`Bớt ${person.name}`} onClick={() => void run(() => setMember(kind, item.id, person.id, false))}>Bớt</Button>
            )}
          </li>
        ))}
      </ul>
      {others.length > 0 && (
        <form
          className="mt-3 flex gap-2"
          onSubmit={async (event) => {
            event.preventDefault();
            if (adding && (await run(() => setMember(kind, item.id, adding, true)))) setAdding("");
          }}
        >
          <select aria-label="Người cần thêm" value={adding} onChange={(event) => setAdding(event.target.value)} className={`${selectStyle} min-w-64`}>
            <option value="">Chọn người để thêm</option>
            {others.map((person) => <option key={person.id} value={person.id} disabled={isLocked(person.id)}>{person.name}</option>)}
          </select>
          <Button type="submit">Thêm</Button>
        </form>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
        {isRemoving ? (
          <>
            <p className="mr-2">Xoá {label} {item.name}?</p>
            <Button variant="primary" onClick={async () => { if (!(await run(() => removeCollection(kind, item.id)))) setIsRemoving(false); }}>Xác nhận xoá</Button>
            <Button onClick={() => setIsRemoving(false)}>Huỷ</Button>
          </>
        ) : (
          <Button onClick={() => setIsRemoving(true)}>Xoá {label}</Button>
        )}
      </div>
    </Panel>
  );
}

const roles: Role[] = ["admin", "reviewer", "developer"];

function Roles({ data, run }: { data: People; run: Run }) {
  const [query, setQuery] = useState("");
  const shown = data.people.filter((person) => plain(`${person.name} ${person.email}`).includes(plain(query.trim())));
  return (
    <Panel title="Vai trò trên CMS" action={<SearchField label="Tìm người" placeholder="Tìm theo tên, email" value={query} onChange={setQuery} />}>
      {shown.length === 0 && <p className="py-4 text-soft">Không có ai khớp. Đổi từ khoá.</p>}
      {shown.length > 0 && (
        <table className="w-full table-fixed text-left">
          <thead className="text-xs text-soft">
            <tr className="h-10 border-b border-line [&>th]:px-3 [&>th]:font-semibold">
              <th scope="col">Người</th>
              {roles.map((role) => <th key={role} scope="col" className="w-36 text-center">{roleLabel[role]}</th>)}
            </tr>
          </thead>
          <tbody>
            {shown.map((person) => {
              const isSelf = person.id === me().id;
              return (
                <tr key={person.id} className="border-line not-first:border-t">
                  <th scope="row" className="px-3 py-1.5 font-normal">
                    {person.name} <span className="ml-1 text-xs text-soft">{isSelf ? "Không tự đổi vai trò của mình được" : person.email}</span>
                  </th>
                  {roles.map((role) => (
                    <td key={role} className="text-center">
                      <label className={`inline-grid size-10 place-items-center ${isSelf ? "cursor-not-allowed" : ""}`}>
                        <span className="relative grid size-5 place-items-center">
                          <input
                            type="checkbox"
                            aria-label={`${person.name}: ${roleLabel[role]}`}
                            checked={person.roles.includes(role)}
                            disabled={isSelf}
                            onChange={(event) => void run(() => setRole(person.id, role, event.target.checked))}
                            className="peer absolute inset-0 cursor-pointer appearance-none rounded-md border border-outline bg-white checked:bg-outline disabled:cursor-not-allowed disabled:border-line disabled:bg-container"
                          />
                          <Check className="pointer-events-none relative size-4 text-on-ink opacity-0 peer-checked:opacity-100 peer-disabled:text-outline" aria-hidden />
                        </span>
                      </label>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Panel>
  );
}
