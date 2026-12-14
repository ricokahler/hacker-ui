# Composing a flow

This guide walks through the settings-and-invite workbench flow specified in `PROGRESS.md` (Stages 1 and 5) using only HackerUI primitives and covering every state transition and edge case.

Note: `PROGRESS.md` tracks the interactive workbench in `site/` as work in progress. Every component, slot, and variant shown below exists in `src/` today.

## Primitives in the flow

The workbench combines controls from `hacker-ui` and `hacker-ui/react` without custom component CSS:

| Job in the flow | Primitive | Source |
| --- | --- | --- |
| Brand tint and light/dark scheme | `tint`, `dark`, `light` | `src/theme.ts` |
| Control size and emphasis pickers | `Segmented` (`size`), `Select` (`size`) | `src/segmented.ts`, `src/select.ts` |
| Email and role inputs with validation | `Field`, `TextInput`, `Select`, `Switch` | `src/field.ts`, `src/react/Field.tsx`, `src/textInput.ts`, `src/react/Switch.tsx` |
| Submit, simulate failure, reset, copy | `Button` (`variant`, `size`) | `src/button.ts` |
| Inline commit status and errors | `Alert` (`tone`), `Progress` (`size`) | `src/alert.ts`, `src/progress.ts` |
| Zero-record state | `EmptyState` | `src/emptyState.ts` |
| Resulting records | `List` or `Table` | `src/list.ts`, `src/table.ts` |

## The main path

`PROGRESS.md` Stage 1 defines six steps for the flow on both 390px and 1440px viewports:

1. **Pick a tint and scheme.** Apply `tint` with `--tint` on the workspace root (or omit `tint` for the monochrome default) and optionally apply `dark` or `light` (`src/theme.ts`). Every control inside recalculates its accent tokens in CSS.
2. **Adjust real controls and variants in place.** Bind a `Segmented` group to `size` (`'sm' | 'md' | 'lg'`) and another to `variant` (`'filled' | 'outlined' | 'ghost'`), and pass those selections straight into `TextInput`, `Select`, `Segmented`, and `Button`.
3. **Enter invalid input and recover.** Submit with an empty or malformed email. Set `emailError` so `<Field error={emailError}>` wires `aria-invalid="true"`, `aria-describedby`, and `aria-errormessage`, then move focus to the first invalid control. When the user types a valid email, clear `emailError` immediately.
4. **Commit locally.** Nothing leaves the page (`PROGRESS.md` Stages 1 and 5: no `fetch` or external form submission). Mark the records region `aria-busy="true"` while running a short local commit step (if simulated), render `<Progress size="sm" aria-label="Saving invite" />`, then clear `aria-busy`.
5. **Show success and the resulting record.** Append the new record to state, render it in `List` or `Table`, and mount `<Alert tone="success">` (`role="status"`).
6. **Copy source for a teammate or agent.** Generate both a plain-markup snippet (`hacker-ui`) and a React snippet (`hacker-ui/react`) from the exact `size`, `variant`, and `tint` state currently rendered on screen, so the copied code matches the live demo.

### Core form and validation wiring

```tsx
import { useRef, useState } from 'react';
import {
  Alert,
  Button,
  EmptyState,
  Field,
  List,
  Segmented,
  Select,
  TextInput,
} from 'hacker-ui/react';

type Member = { email: string; role: string };
type Size = 'sm' | 'md' | 'lg';
type Emphasis = 'filled' | 'outlined' | 'ghost';

export function InviteFlow() {
  const [size, setSize] = useState<Size>('md');
  const [variant, setVariant] = useState<Emphasis>('filled');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('member');
  const [members, setMembers] = useState<Member[]>([]);
  const [emailError, setEmailError] = useState<string>();
  const [notice, setNotice] = useState<{ tone: 'success' | 'warning' | 'danger'; title: string; body: string }>();
  const formRef = useRef<HTMLFormElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  function focusFirstInvalid() {
    queueMicrotask(() => {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], :invalid')?.focus();
    });
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const cleaned = email.trim().toLowerCase();

    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setEmailError('Enter a valid email address.');
      setNotice(undefined);
      focusFirstInvalid();
      return;
    }

    if (members.some((m) => m.email === cleaned)) {
      setEmailError('That email is already in the workspace.');
      setNotice({
        tone: 'warning',
        title: 'Duplicate entry',
        body: `${cleaned} is already listed below.`,
      });
      focusFirstInvalid();
      return;
    }

    setEmailError(undefined);
    setMembers((prev) => [{ email: cleaned, role }, ...prev]);
    setEmail('');
    setNotice({
      tone: 'success',
      title: 'Invite recorded locally',
      body: `${cleaned} (${role}) was added. Nothing was sent.`,
    });
  }

  return (
    <section>
      <Segmented aria-label="Control size" value={size} onValueChange={(v) => setSize(v as Size)}>
        <Segmented.Option value="sm">SM</Segmented.Option>
        <Segmented.Option value="md">MD</Segmented.Option>
        <Segmented.Option value="lg">LG</Segmented.Option>
      </Segmented>

      <Segmented aria-label="Button emphasis" value={variant} onValueChange={(v) => setVariant(v as Emphasis)}>
        <Segmented.Option value="filled">Filled</Segmented.Option>
        <Segmented.Option value="outlined">Outlined</Segmented.Option>
        <Segmented.Option value="ghost">Ghost</Segmented.Option>
      </Segmented>

      <form ref={formRef} onSubmit={onSubmit} noValidate>
        <Field label="Member email" hint="Stored in this browser only." error={emailError}>
          <TextInput
            ref={emailRef}
            type="email"
            required
            size={size}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (emailError) setEmailError(undefined);
            }}
          />
        </Field>

        <Field label="Role">
          <Select size={size} value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </Select>
        </Field>

        <Button type="submit" variant={variant} size={size}>Add member</Button>
      </form>

      {notice && (
        <Alert tone={notice.tone}>
          <Alert.Title>{notice.title}</Alert.Title>
          <p>{notice.body}</p>
        </Alert>
      )}

      {members.length === 0 ? (
        <EmptyState>
          <EmptyState.Title level={3}>No members yet</EmptyState.Title>
          <EmptyState.Body>Add a member above to see the local record list.</EmptyState.Body>
          <EmptyState.Actions>
            <Button variant="outlined" size={size} onClick={() => emailRef.current?.focus()}>
              Focus email field
            </Button>
          </EmptyState.Actions>
        </EmptyState>
      ) : (
        <List>
          {members.map((member) => (
            <List.Row key={member.email}>
              <List.Main>
                {member.email}
                <small>{member.role}</small>
              </List.Main>
            </List.Row>
          ))}
        </List>
      )}
    </section>
  );
}
```

## Handling the six edge cases

`PROGRESS.md` (Stages 1 and 5) requires the flow to handle every edge case cleanly:

1. **Empty state.** Before the first commit (or after clearing all entries), show `<EmptyState>` with a button that moves focus straight to the email input.
2. **Conflicting input (duplicate entry).** Reject duplicates before adding a second row. Set `emailError` on `<Field>`, keep the entered email so the user can edit it, move focus back to the input, and optionally mount `<Alert tone="warning">`.
3. **Failure (simulated local error).** When a simulated failure triggers, mount `<Alert tone="danger">` (`role="alert"`) and do **not** clear the form fields, so the user can retry without retyping.
4. **Interruption (reload mid-edit).** Save draft fields, records, and toolbar preferences (`tint`, `scheme`, `size`, `variant`) to `localStorage` inside a `try/catch` block so a mid-edit reload restores the user's work.
5. **Stale or malformed saved prefs.** Never trust raw JSON from `localStorage`. Validate every saved variant against the recipe's own `variantKeys` (`button.variantKeys.variant`, `textInput.variantKeys.size` from `src/recipe.ts`) and validate CSS colors with `CSS.supports('color', value)`; fall back to defaults when parsing fails or a stored key is unrecognized:

```ts
import { button, textInput } from 'hacker-ui';

function readPrefs(raw: string | null) {
  const fallback = {
    size: textInput.defaultVariants.size ?? 'md',
    variant: button.defaultVariants.variant ?? 'outlined',
    scheme: 'system' as 'system' | 'light' | 'dark',
    tint: '' as string,
  };
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const size = textInput.variantKeys.size.includes(String(parsed.size) as 'sm' | 'md' | 'lg')
      ? (parsed.size as 'sm' | 'md' | 'lg')
      : fallback.size;
    const variant = button.variantKeys.variant.includes(String(parsed.variant) as 'filled' | 'outlined' | 'ghost')
      ? (parsed.variant as 'filled' | 'outlined' | 'ghost')
      : fallback.variant;
    const scheme =
      parsed.scheme === 'light' || parsed.scheme === 'dark' || parsed.scheme === 'system'
        ? parsed.scheme
        : fallback.scheme;
    const tint = typeof parsed.tint === 'string' && CSS.supports('color', parsed.tint) ? parsed.tint : '';
    return { size, variant, scheme, tint };
  } catch {
    return fallback;
  }
}
```

6. **Reset and focus after transitions.** Provide a reset button that removes the `localStorage` keys, restores monochrome default tint, system scheme, and default variants, and announces the reset in `<Alert>` (`role="status"`). After any transition that removes the focused element (such as clearing the last record into `EmptyState`), move focus to a predictable surviving control rather than letting focus fall to `document.body`.
