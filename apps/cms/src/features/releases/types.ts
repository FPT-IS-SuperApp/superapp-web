export type Group = { id: string; name: string; people: number };

export type ReleaseEvent = { at: string; who: string; kind: "published" | "revoked"; app: string; version: string; team: string };
