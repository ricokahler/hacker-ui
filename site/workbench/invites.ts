// The workbench's data: a draft invite, the invites saved in this browser,
// and the checks an invite must pass. Nothing here talks to a network.

export const roles = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'admin', label: 'Admin' },
] as const;

export type Role = (typeof roles)[number]['value'];

export type Draft = { name: string; email: string; role: Role; note: string; notify: boolean };
export type Invite = Draft & { id: string };
export type Problems = Partial<Record<'name' | 'email' | 'note', string>>;

export const emptyDraft: Draft = { name: '', email: '', role: 'editor', note: '', notify: true };
export const example: Draft = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  role: 'editor',
  note: 'Welcome aboard. Start with the reference.',
  notify: true,
};

export const NOTE_LIMIT = 200;

const text = (value: unknown, limit = 400) => (typeof value === 'string' ? value.slice(0, limit) : '');
const role = (value: unknown): Role => roles.find((option) => option.value === value)?.value ?? 'editor';

/** A saved draft, field by field, or undefined when it is missing, malformed or empty. */
export function parseDraft(value: unknown): Draft | undefined {
  if (typeof value !== 'object' || value === null) return undefined;
  const saved = value as Record<string, unknown>;
  const draft: Draft = {
    name: text(saved.name),
    email: text(saved.email),
    role: role(saved.role),
    note: text(saved.note),
    notify: saved.notify !== false,
  };
  return isEmpty(draft) ? undefined : draft;
}

/** The same values in every field. */
export const sameDraft = (a: Draft, b: Draft) =>
  a.name === b.name && a.email === b.email && a.role === b.role && a.note === b.note && a.notify === b.notify;

/** Nothing changed from a fresh form: no text, and the role and notify left as they start. */
export const isEmpty = (draft: Draft) =>
  sameDraft({ ...draft, name: draft.name.trim(), email: draft.email.trim(), note: draft.note.trim() }, emptyDraft);

/** Saved invites; malformed entries are dropped. */
export function parseInvites(value: unknown): Invite[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (typeof entry !== 'object' || entry === null) return [];
    const saved = entry as Record<string, unknown>;
    const invite = { ...emptyDraft, ...parseDraft(saved), id: text(saved.id, 64) };
    return invite.id && invite.name && invite.email ? [invite] : [];
  });
}

// The HTML standard's valid e-mail address, which is what <input type="email">
// checks, plus a dot in the domain: ada@example..com and ada@localhost fail.
const emailPattern =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export const isEmail = (email: string) => emailPattern.test(email);

const sameEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** What is wrong with a draft, per field. A taken email is a conflict with an invite already saved. */
export function check(draft: Draft, invites: Invite[]): Problems {
  const problems: Problems = {};
  if (!draft.name.trim()) problems.name = 'Enter their name.';
  const email = draft.email.trim();
  if (!email) problems.email = 'Enter their email address.';
  else if (!isEmail(email)) problems.email = 'Enter a whole address, like ada@example.com.';
  else if (invites.some((invite) => sameEmail(invite.email, email)))
    problems.email = 'This address is already invited. Use another one, or remove it from the list.';
  if (draft.note.length > NOTE_LIMIT) problems.note = `Keep the note to ${NOTE_LIMIT} characters or fewer.`;
  return problems;
}

export const fields = ['name', 'email', 'note'] as const;

export const roleLabel = (value: Role) => roles.find((option) => option.value === value)!.label;
