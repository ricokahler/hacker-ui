// The source of the workbench form, as the person sees it: once with class
// strings (any framework) and once with the React components. Form.tsx
// renders the same structure; test/site.test.ts checks that the class-string
// source and the rendered form have the same elements and classes, in order.

import { roles, type Problems, type Role } from './invites';

export type FormLook = {
  size: 'sm' | 'md' | 'lg';
  emphasis: 'filled' | 'outlined' | 'ghost';
  role: Role;
  notify: boolean;
  problems: Problems;
};

/** The words on the form, shared with Form.tsx so the two cannot drift. */
export const copy = {
  name: { label: 'Name', hint: 'As it appears on their account.' },
  email: { label: 'Email', hint: 'Checked against the invites saved in this browser.' },
  role: { label: 'Role', hint: 'Admins can invite others.' },
  note: { label: 'Note', hint: 'Optional, up to 200 characters.' },
  notify: 'Notify them (simulated: nothing is sent)',
  submit: 'Invite',
  clear: 'Clear',
};

export const formStyle = { display: 'grid', gap: 20 } as const;
export const actionsStyle = { display: 'flex', flexWrap: 'wrap', gap: 8 } as const;

const escape = (text: string) =>
  text.replace(/[&<>"{}]/g, (char) => `&${{ '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot', '{': '#123', '}': '#125' }[char]};`);

/** `{ size: 'sm' }` without defaults, or nothing. */
function args(pairs: [string, string, string][]) {
  const picked = pairs.filter(([, value, fallback]) => value !== fallback).map(([name, value]) => `${name}: '${value}'`);
  return picked.length ? `{ ${picked.join(', ')} }` : '';
}

const props = (pairs: [string, string, string][]) =>
  pairs
    .filter(([, value, fallback]) => value !== fallback)
    .map(([name, value]) => ` ${name}="${value}"`)
    .join('');

/** Class strings: `field().root`, `textInput({ size: 'sm' })`. Works in any framework that takes `class`. */
export function classesSource({ size, emphasis, role, notify, problems }: FormLook) {
  const input = `textInput(${args([['size', size, 'md']])})`;
  const seg = `segmented(${args([['size', size, 'md']])})`;
  const field = (key: 'name' | 'email' | 'note', control: (attrs: string) => string) => {
    const id = `invite-${key}`;
    const error = problems[key];
    const described = error ? `${id}-hint ${id}-error` : `${id}-hint`;
    const invalid = error ? ` aria-invalid="true" aria-errormessage="${id}-error"` : '';
    return [
      `  <div class={field().root}>`,
      `    <label for="${id}" class={field().label}>${copy[key].label}</label>`,
      `    ${control(`id="${id}" name="${key}" aria-describedby="${described}"${invalid}`)}`,
      `    <p id="${id}-hint" class={field().hint}>${copy[key].hint}</p>`,
      ...(error ? [`    <p id="${id}-error" class={field().error}>${escape(error)}</p>`] : []),
      `  </div>`,
    ];
  };

  return [
    `import { button, checkbox, field, segmented, textArea, textInput } from 'hacker-ui';`,
    ``,
    `<form novalidate style="display: grid; gap: 20px">`,
    ...field('name', (attrs) => `<input ${attrs} required autocomplete="off" class={${input}} />`),
    ...field('email', (attrs) => `<input ${attrs} type="email" required autocomplete="off" class={${input}} />`),
    `  <div class={field().root}>`,
    `    <p id="invite-role" class={field().label}>${copy.role.label}</p>`,
    `    <div role="radiogroup" aria-labelledby="invite-role" aria-describedby="invite-role-hint" class={${seg}.root}>`,
    ...roles.map(
      ({ value, label }) =>
        `      <label class={${seg}.option}><input type="radio" name="role" value="${value}"${value === role ? ' checked' : ''} />${label}</label>`,
    ),
    `    </div>`,
    `    <p id="invite-role-hint" class={field().hint}>${copy.role.hint}</p>`,
    `  </div>`,
    ...field('note', (attrs) => `<textarea ${attrs} class={textArea()}></textarea>`),
    `  <label><input type="checkbox" role="switch" name="notify"${notify ? ' checked' : ''} class={checkbox()} /> ${copy.notify}</label>`,
    `  <div style="display: flex; flex-wrap: wrap; gap: 8px">`,
    `    <button type="submit" class={button(${args([['variant', emphasis, 'outlined'], ['size', size, 'md']])})}>${copy.submit}</button>`,
    `    <button type="button" class={button(${args([['variant', 'ghost', 'outlined'], ['size', size, 'md']])})}>${copy.clear}</button>`,
    `  </div>`,
    `</form>`,
  ].join('\n');
}

/** The React components, with the same imports the site uses. */
export function reactSource({ size, emphasis, role, notify, problems }: FormLook) {
  const sized = props([['size', size, 'md']]);
  const error = (key: 'name' | 'email' | 'note') => (problems[key] ? ` error="${escape(problems[key]!)}"` : '');
  const fieldOpen = (key: 'name' | 'email' | 'note') =>
    `      <Field label="${copy[key].label}" hint="${copy[key].hint}"${error(key)}>`;

  return [
    `import { field } from 'hacker-ui';`,
    `import { Button, Field, Segmented, Switch, TextArea, TextInput } from 'hacker-ui/react';`,
    ``,
    `export function InviteForm() {`,
    `  return (`,
    `    <form noValidate style={{ display: 'grid', gap: 20 }}>`,
    fieldOpen('name'),
    `        <TextInput name="name" required autoComplete="off"${sized} />`,
    `      </Field>`,
    fieldOpen('email'),
    `        <TextInput name="email" type="email" required autoComplete="off"${sized} />`,
    `      </Field>`,
    `      <div className={field().root}>`,
    `        <p id="invite-role" className={field().label}>${copy.role.label}</p>`,
    `        <Segmented name="role" defaultValue="${role}"${sized} aria-labelledby="invite-role" aria-describedby="invite-role-hint">`,
    ...roles.map(({ value, label }) => `          <Segmented.Option value="${value}">${label}</Segmented.Option>`),
    `        </Segmented>`,
    `        <p id="invite-role-hint" className={field().hint}>${copy.role.hint}</p>`,
    `      </div>`,
    fieldOpen('note'),
    `        <TextArea name="note" />`,
    `      </Field>`,
    `      <label>`,
    `        <Switch name="notify"${notify ? ' defaultChecked' : ''} /> ${copy.notify}`,
    `      </label>`,
    `      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>`,
    `        <Button type="submit"${props([['variant', emphasis, 'outlined']])}${sized}>`,
    `          ${copy.submit}`,
    `        </Button>`,
    `        <Button type="button" variant="ghost"${sized}>`,
    `          ${copy.clear}`,
    `        </Button>`,
    `      </div>`,
    `    </form>`,
    `  );`,
    `}`,
  ].join('\n');
}
