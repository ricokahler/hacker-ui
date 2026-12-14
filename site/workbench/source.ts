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
    `// it checks the form, then hands you the values.`,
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
    ...classesScript,
  ].join('\n');
}

// The template's behavior: the browser's own checks (required, type="email"),
// shown in HackerUI's error part and wired by id, cleared as each is fixed.
const classesScript = [
  "const form = host.querySelector('form');",
  'const controls = () => [...form.elements].filter((control) => control.willValidate && control.id);',
  '',
  '// A control loses its error, its invalid state and the description that pointed at it.',
  'function clear(control) {',
  '  const id = `${control.id}-error`;',
  '  form.querySelector(`#${id}`)?.remove();',
  "  control.removeAttribute('aria-invalid');",
  "  control.removeAttribute('aria-errormessage');",
  "  const described = (control.getAttribute('aria-describedby') ?? '').split(' ').filter((part) => part && part !== id);",
  "  control.setAttribute('aria-describedby', described.join(' '));",
  '}',
  '',
  '// Shows the browser\'s message for an invalid control; true when it is valid.',
  'function report(control) {',
  '  clear(control);',
  '  if (control.checkValidity()) return true;',
  '  const id = `${control.id}-error`;',
  "  const error = Object.assign(document.createElement('p'), { id, className: field().error });",
  '  error.textContent = control.validationMessage;',
  '  control.parentElement.append(error);',
  "  control.setAttribute('aria-invalid', 'true');",
  "  control.setAttribute('aria-errormessage', id);",
  "  control.setAttribute('aria-describedby', `${control.getAttribute('aria-describedby') ?? ''} ${id}`.trim());",
  '  return false;',
  '}',
  '',
  "form.addEventListener('input', (event) => {",
  "  if (event.target.hasAttribute('aria-invalid')) report(event.target);",
  '});',
  "form.addEventListener('reset', () => controls().forEach(clear));",
  "form.addEventListener('submit', (event) => {",
  '  event.preventDefault();',
  '  const invalid = controls().filter((control) => !report(control));',
  '  if (invalid.length) return invalid[0].focus();',
  '  const invite = Object.fromEntries(new FormData(form));',
  "  console.log('Save this invite:', invite);",
  '});',
];

/** The React components, with the same imports the site uses. */
export function reactSource(look: FormLook) {
  const { size, emphasis, role, notify, problems, tint } = look;
  const sized = props([['size', size, 'md']]);
  const fieldOpen = (key: 'name' | 'email' | 'note') =>
    `      <Field label="${copy[key].label}" hint="${copy[key].hint}" error={errors.${key}}>`;
  const shown = (['name', 'email', 'note'] as const).filter((key) => problems[key]);
  const initial = shown.length ? `{ ${shown.map((key) => `${key}: '${escape(problems[key]!).replace(/'/g, '&#39;')}'`).join(', ')} }` : '{}';
  const onForm = layers(look);
  const style = tint
    ? `{ '--tint': '${escape(tint)}', display: 'grid', gap: 20 } as CSSProperties`
    : `{ display: 'grid', gap: 20 }`;

  return [
    `import { ${['field', ...onForm].sort().join(', ')} } from 'hacker-ui';`,
    `import { Button, Field, Segmented, Switch, TextArea, TextInput } from 'hacker-ui/react';`,
    `import { useState${tint ? ', type CSSProperties' : ''} } from 'react';`,
    ``,
    `type Control = HTMLInputElement | HTMLTextAreaElement;`,
    ``,
    `/** The controls the browser checks: required, type="email". */`,
    `const checked = (form: HTMLFormElement) =>`,
    `  [...form.elements].filter((element): element is Control => 'willValidate' in element && (element as Control).willValidate && !!(element as Control).id);`,
    ``,
    `/** The invite form. Nothing here sends anything: onInvite gets the values once they pass. */`,
    `export function InviteForm({ onInvite }: { onInvite: (invite: FormData) => void }) {`,
    `  const [errors, setErrors] = useState<Record<string, string>>(${initial});`,
    `  return (`,
    `    <form`,
    `      noValidate`,
    ...(onForm.length ? [`      className={\`${onForm.map((name) => `\${${name}}`).join(' ')}\`}`] : []),
    `      style={${style}}`,
    `      onSubmit={(event) => {`,
    `        event.preventDefault();`,
    `        const form = event.currentTarget;`,
    `        const invalid = checked(form).filter((control) => !control.checkValidity());`,
    `        setErrors(Object.fromEntries(invalid.map((control) => [control.name, control.validationMessage])));`,
    `        // Focus after the render that attaches the error.`,
    `        if (invalid.length) requestAnimationFrame(() => invalid[0].focus());`,
    `        else onInvite(new FormData(form));`,
    `      }}`,
    `      onInput={(event) => {`,
    `        const control = event.target as Control;`,
    `        if (!(control.name in errors)) return;`,
    `        const { [control.name]: _fixed, ...rest } = errors;`,
    `        setErrors(control.checkValidity() ? rest : { ...rest, [control.name]: control.validationMessage });`,
    `      }}`,
    `      onReset={() => setErrors({})}`,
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
