// The source of the workbench form, as the person sees it: once as an HTML
// template with HackerUI's class strings (any framework, or none), and once
// with the React components. Both carry the tint and scheme on screen, and
// both handle submit, so a paste runs without sending anything.
// Workbench.tsx renders the same structure; test/site.test.ts checks that the
// template and the rendered form have the same elements and classes, in order.

import { roles, type Problems, type Role } from './invites';

export type FormLook = {
  size: 'sm' | 'md' | 'lg';
  emphasis: 'filled' | 'outlined' | 'ghost';
  role: Role;
  notify: boolean;
  problems: Problems;
  /** The page's tint, or null for the ink. */
  tint: string | null;
  scheme: 'system' | 'light' | 'dark';
};

/** The words on the form, shared with Workbench.tsx so the two cannot drift. */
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

// Text that lands in HTML or JSX. No word of it can open a tag, an
// attribute, an expression or a template interpolation.
const escape = (text: string) =>
  text.replace(
    /[&<>"{}`$]/g,
    (char) =>
      `&${{ '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot', '{': '#123', '}': '#125', '`': '#96', $: '#36' }[char]};`,
  );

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

/** The library's layer classes the form needs for the tint and scheme on screen. */
const layers = ({ tint, scheme }: FormLook) => [...(tint ? ['tint'] : []), ...(scheme === 'system' ? [] : [scheme])];

/** An HTML template with class strings, as runnable JavaScript: `class="${textInput({ size: 'sm' })}"`. */
export function classesSource(look: FormLook) {
  const { size, emphasis, role, notify, problems, tint } = look;
  const input = `textInput(${args([['size', size, 'md']])})`;
  const seg = `segmented(${args([['size', size, 'md']])})`;
  const cls = (expression: string) => `class="\${${expression}}"`;
  const field = (key: 'name' | 'email' | 'note', control: (attrs: string) => string) => {
    const id = `invite-${key}`;
    const error = problems[key];
    const described = error ? `${id}-hint ${id}-error` : `${id}-hint`;
    const invalid = error ? ` aria-invalid="true" aria-errormessage="${id}-error"` : '';
    return [
      `    <div ${cls('field().root')}>`,
      `      <label for="${id}" ${cls('field().label')}>${copy[key].label}</label>`,
      `      ${control(`id="${id}" name="${key}" aria-describedby="${described}"${invalid}`)}`,
      `      <p id="${id}-hint" ${cls('field().hint')}>${copy[key].hint}</p>`,
      ...(error ? [`      <p id="${id}-error" ${cls('field().error')}>${escape(error)}</p>`] : []),
      `    </div>`,
    ];
  };

  const onForm = layers(look);
  const formClass = onForm.length ? ` class="${onForm.map((name) => `\${${name}}`).join(' ')}"` : '';
  const formStyleText = `${tint ? `--tint: ${escape(tint)}; ` : ''}display: grid; gap: 20px`;
  const imports = ['button', 'checkbox', 'field', 'segmented', 'textArea', 'textInput', ...onForm].sort();

  return [
    `import { ${imports.join(', ')} } from 'hacker-ui';`,
    ``,
    `// The invite form with HackerUI's class strings. Nothing here sends anything:`,
    `// handle the submit yourself.`,
    `const host = document.querySelector('#invite');`,
    `host.innerHTML = \``,
    `  <form novalidate${formClass} style="${formStyleText}">`,
    ...field('name', (attrs) => `<input ${attrs} required autocomplete="off" ${cls(input)} />`),
    ...field('email', (attrs) => `<input ${attrs} type="email" required autocomplete="off" ${cls(input)} />`),
    `    <div ${cls('field().root')}>`,
    `      <p id="invite-role" ${cls('field().label')}>${copy.role.label}</p>`,
    `      <div role="radiogroup" aria-labelledby="invite-role" aria-describedby="invite-role-hint" ${cls(`${seg}.root`)}>`,
    ...roles.map(
      ({ value, label }) =>
        `        <label ${cls(`${seg}.option`)}><input type="radio" name="role" value="${value}"${value === role ? ' checked' : ''} />${label}</label>`,
    ),
    `      </div>`,
    `      <p id="invite-role-hint" ${cls('field().hint')}>${copy.role.hint}</p>`,
    `    </div>`,
    ...field('note', (attrs) => `<textarea ${attrs} ${cls('textArea()')}></textarea>`),
    `    <label><input type="checkbox" role="switch" name="notify"${notify ? ' checked' : ''} ${cls('checkbox()')} /> ${copy.notify}</label>`,
    `    <div style="display: flex; flex-wrap: wrap; gap: 8px">`,
    `      <button type="submit" ${cls(`button(${args([['variant', emphasis, 'outlined'], ['size', size, 'md']])})`)}>${copy.submit}</button>`,
    `      <button type="reset" ${cls(`button(${args([['variant', 'ghost', 'outlined'], ['size', size, 'md']])})`)}>${copy.clear}</button>`,
    `    </div>`,
    `  </form>`,
    `\`;`,
    ``,
    `host.querySelector('form').addEventListener('submit', (event) => {`,
    `  event.preventDefault();`,
    `  const invite = Object.fromEntries(new FormData(event.currentTarget));`,
    `  console.log('Save this invite:', invite);`,
    `});`,
  ].join('\n');
}

/** The React components, with the same imports the site uses. */
export function reactSource(look: FormLook) {
  const { size, emphasis, role, notify, problems, tint } = look;
  const sized = props([['size', size, 'md']]);
  const error = (key: 'name' | 'email' | 'note') => (problems[key] ? ` error="${escape(problems[key]!)}"` : '');
  const fieldOpen = (key: 'name' | 'email' | 'note') =>
    `      <Field label="${copy[key].label}" hint="${copy[key].hint}"${error(key)}>`;
  const onForm = layers(look);
  const style = tint
    ? `{ '--tint': '${escape(tint)}', display: 'grid', gap: 20 } as CSSProperties`
    : `{ display: 'grid', gap: 20 }`;

  return [
    `import { ${['field', ...onForm].sort().join(', ')} } from 'hacker-ui';`,
    `import { Button, Field, Segmented, Switch, TextArea, TextInput } from 'hacker-ui/react';`,
    ...(tint ? [`import type { CSSProperties } from 'react';`] : []),
    ``,
    `/** The invite form. Nothing here sends anything: onInvite gets the form's values. */`,
    `export function InviteForm({ onInvite }: { onInvite: (invite: FormData) => void }) {`,
    `  return (`,
    `    <form`,
    `      noValidate`,
    ...(onForm.length ? [`      className={\`${onForm.map((name) => `\${${name}}`).join(' ')}\`}`] : []),
    `      style={${style}}`,
    `      onSubmit={(event) => {`,
    `        event.preventDefault();`,
    `        onInvite(new FormData(event.currentTarget));`,
    `      }}`,
    `    >`,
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
    `        <Button type="reset" variant="ghost"${sized}>`,
    `          ${copy.clear}`,
    `        </Button>`,
    `      </div>`,
    `    </form>`,
    `  );`,
    `}`,
  ].join('\n');
}
