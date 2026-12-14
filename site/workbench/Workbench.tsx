import { css } from 'flair';
import { button, field, t, table, textInput } from 'hacker-ui';
import {
  Alert,
  Button,
  Chip,
  EmptyState,
  Field,
  Modal,
  Progress,
  Segmented,
  Switch,
  Table,
  TextArea,
  TextInput,
} from 'hacker-ui/react';
import { useEffect, useId, useRef, useState, type FormEvent, type RefObject } from 'react';
import { Code } from '../Code';
import { head, lede, title } from '../Section';
import { canStore, DRAFT_KEY, exclusive, INVITES_KEY, readJson, remove, resetAll, setPrefs, usePrefs, writeJson, type Prefs } from '../store';
import { display, eyebrow, sr } from '../theme';
import {
  check,
  emptyDraft,
  example,
  fields,
  isEmpty,
  sameDraft,
  parseDraft,
  parseInvites,
  roleLabel,
  roles,
  type Draft,
  type Invite,
  type Problems,
} from './invites';
import { actionsStyle, classesSource, copy, formStyle, reactSource } from './source';

// ------------------------------------------------------------------ layout

const root = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${t.space[6]};
`;

const bench = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${t.space[5]};

  @media (width >= 1180px) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: start;

    & > [data-wide] {
      grid-column: 1 / -1;
    }
  }
`;

// A sheet on the paper. While you work in it, it lifts onto a hard shadow.
const panel = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: ${t.space[5]};
  min-width: 0;
  padding: ${t.space[6]};
  border: 1.5px solid ${t.color.lineStrong};
  border-radius: ${t.radius};
  background: ${t.color.raised};
  color: ${t.color.text};
  transition-property: box-shadow, border-color, transform;
  transition-duration: ${t.duration};

  &:focus-within {
    border-color: ${t.color.text};
    box-shadow: 5px 5px 0 ${t.color.accentText};
  }

  @media (width < 640px) {
    padding: ${t.space[5]} ${t.space[4]};
  }
`;

const step = css`
  display: flex;
  align-items: baseline;
  gap: ${t.space[3]};
  margin: 0;
  font-size: 26px;

  & > span {
    color: ${t.color.accentText};
  }
`;

const strip = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${t.space[4]} ${t.space[6]};
`;

const control = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${t.space[2]} ${t.space[3]};
`;

const resultsHead = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${t.space[2]};

  & > h4:focus-visible {
    outline-offset: 4px;
  }
`;

const foot = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${t.space[3]};
  padding-top: ${t.space[4]};
  border-top: 1px solid ${t.color.line};
  color: ${t.color.muted};
  font-size: ${t.type.small};

  & > p {
    margin: 0;
    max-width: 52ch;
  }
`;

const alertActions = css`
  display: flex;
  flex-wrap: wrap;
  gap: ${t.space[2]};
  margin-top: ${t.space[1]};
`;

const busy = css`
  display: flex;
  align-items: center;
  gap: ${t.space[3]};
  color: ${t.color.muted};
  font-size: ${t.type.small};

  & > progress {
    flex: 1;
  }
`;

// A cell's second line: the email under the name, the notice under the role.
const who = css`
  overflow-wrap: anywhere;

  & > small {
    display: block;
    color: ${t.color.muted};
    font-size: ${t.type.small};
  }
`;

// ------------------------------------------------------------------- state

type Status =
  | { kind: 'restored' }
  | { kind: 'saved'; invite: Invite }
  | { kind: 'failed'; why: 'simulated' | 'storage' }
  | { kind: 'conflict'; email: string }
  | { kind: 'removed'; name: string }
  | { kind: 'reset' }
  | null;

type Focus = 'status' | 'results' | (typeof fields)[number] | null;

const newId = () => (typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : String(Date.now()));

/** The variant pickers read their options from the recipes, so they list exactly what the library has. */
const sizeKeys = textInput.variantKeys.size as readonly Prefs['size'][];
const emphasisKeys = button.variantKeys.variant as readonly Prefs['emphasis'][];
const stripedKeys = table.variantKeys.striped;

export function Workbench() {
  const prefs = usePrefs();
  const { size, emphasis, striped } = prefs;
  const id = useId();

  const [restored] = useState(() => parseDraft(readJson(DRAFT_KEY)));
  const [draft, setDraft] = useState<Draft>(restored ?? emptyDraft);
  const [invites, setInvites] = useState<Invite[]>(() => parseInvites(readJson(INVITES_KEY)));
  const [problems, setProblems] = useState<Problems>({});
  const [status, setStatus] = useState<Status>(restored ? { kind: 'restored' } : null);
  const [saving, setSaving] = useState(false);
  const [failNext, setFailNext] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [view, setView] = useState<'classes' | 'react'>('classes');

  const refs = {
    name: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    note: useRef<HTMLTextAreaElement>(null),
    status: useRef<HTMLDivElement>(null),
    results: useRef<HTMLHeadingElement>(null),
  } satisfies Record<Exclude<Focus, null>, RefObject<HTMLElement | null>>;

  // Focus moves after the render that shows the new state, so the element
  // it lands on already has its error, its words or its role.
  const focus = useRef<Focus>(null);
  useEffect(() => {
    if (!focus.current) return;
    refs[focus.current].current?.focus();
    focus.current = null;
  });

  // Interruption: the draft is saved on every change and restored on load.
  useEffect(() => {
    if (isEmpty(draft)) remove(DRAFT_KEY);
    else writeJson(DRAFT_KEY, draft);
  }, [draft]);

  // Invites are read and written against storage at the moment of each
  // change, so two tabs never overwrite each other; other tabs hear of it
  // through the storage event.
  const latest = useRef(invites);
  latest.current = invites;
  const stored = () => (canStore() ? parseInvites(readJson(INVITES_KEY)) : latest.current);
  /** Writes the invites; false when storage refused, and then the list stays as stored. */
  const write = (next: Invite[]) => {
    if (!canStore()) return true; // this browser keeps nothing: the list lives in the page
    return next.length ? writeJson(INVITES_KEY, next) : remove(INVITES_KEY);
  };
  const latestDraft = useRef(draft);
  latestDraft.current = draft;
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === INVITES_KEY || event.key === null) setInvites(parseInvites(readJson(INVITES_KEY)));
    };
    addEventListener('storage', sync);
    return () => removeEventListener('storage', sync);
  }, []);

  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const edit = (change: Partial<Draft>) => {
    const next = { ...draft, ...change };
    setDraft(next);
    // A shown error is checked again as the user types, so fixing it clears it.
    const shown = fields.filter((key) => problems[key]);
    if (shown.length) {
      const again = check(next, invites);
      setProblems(Object.fromEntries(shown.filter((key) => again[key]).map((key) => [key, again[key]])));
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const found = check(draft, stored());
    // The browser's own check of the address, in case it is stricter.
    if (!found.email && refs.email.current?.validity.typeMismatch) found.email = 'Enter a whole address, like ada@example.com.';
    setProblems(found);
    const first = fields.find((key) => found[key]);
    if (first) {
      setStatus(null);
      focus.current = first;
      return;
    }
    setSaving(true);
    setStatus(null);
    const snapshot = draft;
    // A local save that takes a moment, so the busy state shows. No request leaves the page.
    timer.current = window.setTimeout(async () => {
      if (failNext) {
        setSaving(false);
        setStatus({ kind: 'failed', why: 'simulated' });
        focus.current = 'status';
        return;
      }
      const invite: Invite = {
        ...snapshot,
        name: snapshot.name.trim(),
        email: snapshot.email.trim(),
        note: snapshot.note.trim(),
        id: newId(),
      };
      // Read, check and write as one step that no other tab can split:
      // another tab may have saved meanwhile.
      const result = await exclusive(INVITES_KEY, () => {
        const current = stored();
        const conflict = check(snapshot, current).email;
        if (conflict) return { current, conflict };
        const next = [...current, invite];
        return write(next) ? { current: next } : { current, failed: true };
      });
      setSaving(false);
      setInvites(result.current);
      if (result.conflict) {
        // The error belongs on the field only while it still holds that address.
        const sameAddress = latestDraft.current.email.trim().toLowerCase() === snapshot.email.trim().toLowerCase();
        if (sameAddress) {
          setProblems({ email: result.conflict });
          focus.current = 'email';
        } else {
          setStatus({ kind: 'conflict', email: invite.email });
          focus.current = 'status';
        }
        return;
      }
      if (result.failed) {
        setStatus({ kind: 'failed', why: 'storage' });
        focus.current = 'status';
        return;
      }
      // Typing during the save is kept: the form clears only if it still shows what was saved.
      setDraft((now) => (sameDraft(now, snapshot) ? emptyDraft : now));
      setStatus({ kind: 'saved', invite });
      focus.current = 'status';
    }, 450);
  };

  const clear = () => {
    setDraft(emptyDraft);
    setProblems({});
    setStatus(null);
    focus.current = 'name';
  };

  const removeInvite = async (invite: Invite) => {
    const result = await exclusive(INVITES_KEY, () => {
      const current = stored();
      const next = current.filter((other) => other.id !== invite.id);
      return write(next) ? { current: next } : { current, failed: true };
    });
    setInvites(result.current);
    setStatus(result.failed ? { kind: 'failed', why: 'storage' } : { kind: 'removed', name: invite.name });
    focus.current = 'status';
  };

  const reset = () => {
    clearTimeout(timer.current);
    resetAll();
    setSaving(false);
    setFailNext(false);
    setInvites([]);
    setDraft(emptyDraft);
    setProblems({});
    setStatus({ kind: 'reset' });
    setConfirming(false);
    focus.current = 'status';
  };

  const look = { size, emphasis, role: draft.role, notify: draft.notify, problems, tint: prefs.tint, scheme: prefs.scheme };
  const source = view === 'classes' ? classesSource(look) : reactSource(look);

  return (
    <section id="workbench" className={root} aria-labelledby="workbench-title" data-nav>
      <header className={head}>
        <p className={eyebrow}>Workbench · everything stays in this browser</p>
        <h2 id="workbench-title" className={`${display} ${title}`}>
          Invite a teammate
        </h2>
        <p className={lede}>
          A real flow built only from HackerUI controls. Change the variants and watch the form change in place. Leave a
          field empty, fix it, invite someone twice, make the save fail. Then copy the source of what you see.
        </p>
      </header>

      <div className={bench}>
        <div className={panel} data-wide role="group" aria-labelledby={`${id}-variants`}>
          <h3 id={`${id}-variants`} className={`${display} ${step}`}>
            <span>0</span> Variants
          </h3>
          <div className={strip}>
            <div className={control}>
              <span className={eyebrow} id={`${id}-size`}>
                Size
              </span>
              <Segmented
                size="sm"
                name="bench-size"
                value={size}
                onValueChange={(value) => setPrefs({ size: value as Prefs['size'] })}
                aria-labelledby={`${id}-size`}
              >
                {sizeKeys.map((key) => (
                  <Segmented.Option key={key} value={key}>
                    {key}
                  </Segmented.Option>
                ))}
              </Segmented>
            </div>
            <div className={control}>
              <span className={eyebrow} id={`${id}-emphasis`}>
                Invite button
              </span>
              <Segmented
                size="sm"
                name="bench-emphasis"
                value={emphasis}
                onValueChange={(value) => setPrefs({ emphasis: value as Prefs['emphasis'] })}
                aria-labelledby={`${id}-emphasis`}
              >
                {emphasisKeys.map((key) => (
                  <Segmented.Option key={key} value={key}>
                    {key}
                  </Segmented.Option>
                ))}
              </Segmented>
            </div>
            {stripedKeys.includes('true') && (
              <label className={control}>
                <Switch checked={striped} onChange={(event) => setPrefs({ striped: event.target.checked })} />
                <span className={eyebrow}>Striped table</span>
              </label>
            )}
            <label className={control}>
              <Switch checked={failNext} onChange={(event) => setFailNext(event.target.checked)} color={t.color.danger} />
              <span className={eyebrow}>Fail the next save</span>
            </label>
          </div>
        </div>

        <div className={panel} role="group" aria-labelledby={`${id}-form`}>
          <h3 id={`${id}-form`} className={`${display} ${step}`}>
            <span>1</span> Fill in
          </h3>
          <form noValidate onSubmit={submit} style={formStyle} aria-busy={saving || undefined} data-bench-form>
            <Field label={copy.name.label} hint={copy.name.hint} error={problems.name}>
              <TextInput
                ref={refs.name}
                name="name"
                required
                autoComplete="off"
                size={size}
                value={draft.name}
                onChange={(event) => edit({ name: event.target.value })}
              />
            </Field>
            <Field label={copy.email.label} hint={copy.email.hint} error={problems.email}>
              <TextInput
                ref={refs.email}
                name="email"
                type="email"
                required
                autoComplete="off"
                size={size}
                value={draft.email}
                onChange={(event) => edit({ email: event.target.value })}
              />
            </Field>
            <div className={field().root}>
              <p id={`${id}-role`} className={field().label}>
                {copy.role.label}
              </p>
              <Segmented
                name="role"
                value={draft.role}
                onValueChange={(value) => edit({ role: value as Draft['role'] })}
                size={size}
                aria-labelledby={`${id}-role`}
                aria-describedby={`${id}-role-hint`}
              >
                {roles.map(({ value, label }) => (
                  <Segmented.Option key={value} value={value}>
                    {label}
                  </Segmented.Option>
                ))}
              </Segmented>
              <p id={`${id}-role-hint`} className={field().hint}>
                {copy.role.hint}
              </p>
            </div>
            <Field label={copy.note.label} hint={copy.note.hint} error={problems.note}>
              <TextArea ref={refs.note} name="note" value={draft.note} onChange={(event) => edit({ note: event.target.value })} />
            </Field>
            <label>
              <Switch name="notify" checked={draft.notify} onChange={(event) => edit({ notify: event.target.checked })} />{' '}
              {copy.notify}
            </label>
            <div style={actionsStyle}>
              <Button type="submit" variant={emphasis} size={size} aria-disabled={saving || undefined}>
                {copy.submit}
              </Button>
              <Button type="button" variant="ghost" size={size} onClick={clear}>
                {copy.clear}
              </Button>
            </div>
          </form>
          {saving && (
            <div className={busy}>
              <Progress aria-label="Saving the invite" />
              <span>Saving locally…</span>
            </div>
          )}
        </div>

        <div className={panel} role="group" aria-labelledby={`${id}-result`} aria-busy={saving || undefined}>
          <h3 id={`${id}-result`} className={`${display} ${step}`}>
            <span>2</span> Result
          </h3>
          {status && <StatusAlert status={status} alertRef={refs.status} onDiscard={clear} />}
          <div className={resultsHead}>
            <h4 ref={refs.results} tabIndex={-1} className={eyebrow} id={`${id}-invites`}>
              Invites in this browser
            </h4>
            <Chip>{invites.length} saved</Chip>
          </div>
          {invites.length === 0 ? (
            <EmptyState>
              <EmptyState.Title level={4}>No invites yet</EmptyState.Title>
              <EmptyState.Body>
                Fill in the form and press Invite. The record stays in this browser; nothing is sent anywhere.
              </EmptyState.Body>
              <EmptyState.Actions>
                <Button
                  size={size}
                  onClick={() => {
                    setDraft(example);
                    setProblems({});
                    setStatus(null);
                    focus.current = 'name';
                  }}
                >
                  Fill in an example
                </Button>
              </EmptyState.Actions>
            </EmptyState>
          ) : (
            <Table striped={striped} data-invites>
              <caption className={sr}>Invites in this browser</caption>
              <thead>
                <tr>
                  <th>Invite</th>
                  <th>Role</th>
                  <th>
                    <span className={sr}>Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {invites.map((invite) => (
                  <tr key={invite.id}>
                    <td className={who}>
                      {invite.name}
                      <small>{invite.email}</small>
                    </td>
                    <td className={who}>
                      {roleLabel(invite.role)}
                      <small>{invite.notify ? 'Notified' : 'Not notified'}</small>
                    </td>
                    <td>
                      <Button variant="ghost" size="sm" aria-label={`Remove ${invite.name}`} onClick={() => removeInvite(invite)}>
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
          <div className={foot}>
            <p>Saved here: your color and scheme, the variants, the draft and the invites.</p>
            <Button size="sm" color={t.color.danger} onClick={() => setConfirming(true)}>
              Reset local data
            </Button>
          </div>
        </div>

        <div className={panel} data-wide role="group" aria-labelledby={`${id}-source`}>
          <h3 id={`${id}-source`} className={`${display} ${step}`}>
            <span>3</span> Copy the source
          </h3>
          <div className={strip}>
            <Segmented
              size="sm"
              name="bench-view"
              value={view}
              onValueChange={(value) => setView(value as 'classes' | 'react')}
              aria-label="Source format"
            >
              <Segmented.Option value="classes">Class strings</Segmented.Option>
              <Segmented.Option value="react">React</Segmented.Option>
            </Segmented>
            <span className={eyebrow}>The form above, as it is now</span>
          </div>
          <Code label={view === 'classes' ? 'Any framework' : 'React'}>{source}</Code>
        </div>
      </div>

      <Modal open={confirming} onClose={() => setConfirming(false)} aria-labelledby={`${id}-reset`}>
        <Modal.Header>
          <h2 id={`${id}-reset`}>Reset local data?</h2>
        </Modal.Header>
        <Modal.Body>
          <p>This forgets your color, scheme and variants, the draft and every invite saved in this browser.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="ghost" onClick={() => setConfirming(false)}>
            Cancel
          </Button>
          <Button variant="filled" color={t.color.danger} onClick={reset}>
            Reset
          </Button>
        </Modal.Footer>
      </Modal>
    </section>
  );
}

function StatusAlert({
  status,
  alertRef,
  onDiscard,
}: {
  status: Exclude<Status, null>;
  alertRef: RefObject<HTMLDivElement | null>;
  onDiscard: () => void;
}) {
  const shared = { ref: alertRef, tabIndex: -1, 'data-status': status.kind };
  switch (status.kind) {
    case 'restored':
      return (
        <Alert {...shared}>
          <Alert.Title>Draft restored</Alert.Title>
          <p>You left an invite unfinished. It was kept in this browser.</p>
          <div className={alertActions}>
            <Button variant="ghost" size="sm" onClick={onDiscard}>
              Discard draft
            </Button>
          </div>
        </Alert>
      );
    case 'saved':
      return (
        <Alert tone="success" {...shared}>
          <Alert.Title>Invite saved</Alert.Title>
          <p>
            {status.invite.name} is invited as {roleLabel(status.invite.role)}. It is saved in this browser only; no
            email was sent.
          </p>
        </Alert>
      );
    case 'failed':
      return (
        <Alert tone="danger" {...shared}>
          <Alert.Title>{status.why === 'storage' ? 'Could not store the change' : 'Could not save the invite'}</Alert.Title>
          <p>
            {status.why === 'storage'
              ? 'This browser refused to store it: its storage may be full or blocked. Nothing changed, and your input is kept.'
              : 'The save failed, because “Fail the next save” is on. Your input is kept: turn it off and press Invite again.'}
          </p>
        </Alert>
      );
    case 'conflict':
      return (
        <Alert tone="warning" {...shared}>
          <Alert.Title>Not saved</Alert.Title>
          <p>{status.email} was invited from another tab while this one was saving. Your form is as you left it.</p>
        </Alert>
      );
    case 'removed':
      return (
        <Alert {...shared}>
          <Alert.Title>Invite removed</Alert.Title>
          <p>{status.name} is no longer on the list.</p>
        </Alert>
      );
    case 'reset':
      return (
        <Alert {...shared}>
          <Alert.Title>Local data cleared</Alert.Title>
          <p>Your color, scheme, variants, draft and invites are gone from this browser.</p>
        </Alert>
      );
  }
}
