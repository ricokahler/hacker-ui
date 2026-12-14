# State and validation

HackerUI styles native HTML states and ARIA attributes directly instead of adding state props, and `Field` connects labels, hints, and errors to controls by id.

## Native and ARIA states in the library

Every state selector in HackerUI reads an HTML state or ARIA attribute already understood by browsers and screen readers:

| State | Selector or attribute | Where HackerUI uses it |
| --- | --- | --- |
| Invalid | `:user-invalid`, `[aria-invalid='true']` | `src/input.ts` (`textInput`, `textArea`, `select`), `src/checkbox.ts`, `src/radio.ts`, `src/field.ts` |
| Required | `:required` | `src/field.ts` adds a decorative `*` (`content: ' *' / ''`) after the label |
| Read-only | `[readonly]` | `src/input.ts` dims the border and fills with `t.color.sunken` |
| Disabled | `:disabled`, `[aria-disabled='true']` | `src/button.ts` and `src/menu.ts` match both; `src/input.ts`, `src/checkbox.ts`, `src/radio.ts`, `src/choice.ts`, `src/chip.ts`, `src/segmented.ts` match `:disabled` |
| Checked / mixed | `:checked`, `:indeterminate` | `src/checkbox.ts` (including `[role='switch']`), `src/radio.ts`, `src/segmented.ts`, `src/progress.ts` (`:indeterminate`) |
| Toggle pressed | `[aria-pressed='true']` | `src/chip.ts` fills a `<button>` chip with `t.color.accent` |
| Current / selected | `[aria-current]:not([aria-current='false'])`, `[aria-selected='true']` | `src/navList.ts` (`aria-current`), `src/list.ts` (`aria-current` and `aria-selected`) |
| Descriptions | `aria-describedby`, `aria-errormessage` | Wired by `Field` / `useField` (`src/react/Field.tsx`); used manually in plain markup (`src/field.ts`, `src/tooltip.ts`) |
| Busy region | `aria-busy="true"` | Set by the app on a loading container alongside `progress` (`src/progress.ts`); no CSS rule is attached |

Notice `:user-invalid` instead of `:invalid`: `:user-invalid` waits until the user interacts with a control or submits the form, so a required input does not show a red border on initial load.

## How `Field` wires controls in React

`Field` (`src/react/Field.tsx`) takes `label` (required), optional `hint`, optional `error`, and a single control as `children`. Inside `Field`:

1. `useId()` generates a base id, producing `${id}-control`, `${id}-hint` (when `hint` is truthy), and `${id}-error` (when `error` is truthy).
2. `<label htmlFor>` links the label to the control: the control's own `id` when you pass one, otherwise a generated one.
3. `FieldContext` passes `{ id, describedBy, errorId }` down to the child control, where `describedBy` joins `hintId` and `errorId`.
4. `TextInput`, `TextArea`, `Select`, `Checkbox`, and `Switch` call `useField(props)` (`src/react/Field.tsx`). `useField` sets `id`, merges `aria-describedby` with any `aria-describedby` already on the control, sets `aria-invalid={true}` while `error` is truthy, and sets `aria-errormessage={errorId}`.

```tsx
import { Field, TextInput } from 'hacker-ui/react';

<Field
  label="Work email"
  hint="Invites stay local in this demo."
  error={emailError}
>
  <TextInput
    type="email"
    required
    value={email}
    onChange={(event) => setEmail(event.target.value)}
  />
</Field>
```

Important details from `src/react/Field.tsx`:

- **Pass an `id` only when you need one.** `Field` keeps an `id` you give its control, even one nested in your own component, and points `<label htmlFor>` at it; otherwise it generates one. The control is also named by `aria-labelledby`, so the name holds either way.
- **When `error` is omitted, no error element is rendered.** Passing `error` triggers both the error paragraph and `aria-invalid="true"`. If you want browser-native `:user-invalid` alone to reveal an error without React state, use the plain `field()` slot classes below.
- **Custom controls.** Export `useField` from `hacker-ui/react` (`src/react/index.ts`) if you wrap another single input and want it to pick up `Field`'s wiring.
- **Groups of controls.** `Radio` (`src/react/Radio.tsx`) and `Segmented` (`src/react/Segmented.tsx`) do not call `useField`, because a group has multiple inputs. Wrap a group in `<fieldset className={field().root}>` with `<legend className={field().label}>` (or give `Segmented` an `aria-label` or `aria-labelledby`).

## What to write by hand in plain markup

In plain markup, `field()` (`src/field.ts`) returns `{ root, label, hint, error }`. You write the `for`, `id`, `aria-describedby`, `aria-errormessage`, and `aria-invalid` attributes explicitly:

```ts
import { field, textInput } from 'hacker-ui';

const f = field();
const inputClass = textInput();
```

```html
<div class="/* f.root */">
  <label for="invite-email" class="/* f.label */">Work email</label>
  <input
    id="invite-email"
    name="email"
    type="email"
    required
    aria-describedby="invite-email-hint"
    class="/* inputClass */"
  />
  <p id="invite-email-hint" class="/* f.hint */">Invites stay local in this demo.</p>
  <p id="invite-email-error" class="/* f.error */">Enter a valid email address.</p>
</div>
```

`src/field.ts` hides the error paragraph with `.${root}:not(:has(:user-invalid, [aria-invalid='true'])) > & { display: none; }`. While the input is valid, the error stays hidden. When native validation fails after interaction (`:user-invalid`) or your script sets `aria-invalid="true"`, the input border turns `t.color.danger` and the error paragraph appears with its icon.

Point the description at the error only while it shows. Browsers read a hidden element that `aria-describedby` names, so an error id listed on a valid input is announced anyway. When your script finds the error, set all three together, and remove them when it is fixed:

```ts
input.setAttribute('aria-invalid', 'true');
input.setAttribute('aria-describedby', 'invite-email-hint invite-email-error');
input.setAttribute('aria-errormessage', 'invite-email-error');
```

React `Field` does this for you: it renders the error, and adds its id, only while `error` is set.

For a group of radios or checkboxes in plain markup, put `f.root` on `<fieldset>` and `f.label` on `<legend>`:

```html
<fieldset class="/* f.root */">
  <legend class="/* f.label */">Role</legend>
  <label><input type="radio" name="role" value="member" class="/* radio() */" /> Member</label>
  <label><input type="radio" name="role" value="admin" class="/* radio() */" /> Admin</label>
</fieldset>
```

## Focusing the first invalid field

HackerUI does not move focus on submit (`PROGRESS.md`, Stages 2 and 5). Your form handler owns focus recovery so keyboard and screen-reader users immediately hear the invalid field's label, hint, and error:

```tsx
function onSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const nextErrors = validate(values);
  setErrors(nextErrors);

  if (Object.keys(nextErrors).length > 0) {
    const form = event.currentTarget;
    queueMicrotask(() => {
      form.querySelector<HTMLElement>('[aria-invalid="true"], :invalid')?.focus();
    });
    return;
  }

  commit(values);
}
```

Once the user edits the field and fixes the problem, clear the field's error so `aria-invalid` is removed and the border and error line return to normal immediately.
