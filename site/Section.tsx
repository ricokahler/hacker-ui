import { css } from 'flair';
import { t } from 'hacker-ui';
import { Segmented, Switch } from 'hacker-ui/react';
import { useId, useState, type ReactNode } from 'react';
import { Code } from './Code';
import { snippet } from './snippet';
import { display, eyebrow } from './theme';

const root = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${t.space[5]};
`;

export const head = css`
  display: grid;
  gap: ${t.space[2]};

  &:focus-visible {
    outline-offset: 6px;
  }
`;

export const title = css`
  margin: 0;
  font-size: 44px;

  @media (width < 640px) {
    font-size: 36px;
  }
`;

export const lede = css`
  max-width: 64ch;
  margin: 0;
  color: ${t.color.muted};
  font-size: 17px;
`;

const api = css`
  margin: ${t.space[1]} 0 0;
  overflow-wrap: anywhere;
  color: ${t.color.text};
  font: ${t.type.small} / ${t.leading.body} ${t.font.mono};

  & > b {
    margin-inline-end: ${t.space[2]};
    color: ${t.color.muted};
    font: ${t.font.label};
    letter-spacing: ${t.tracking};
    text-transform: uppercase;
  }
`;

const demo = css`
  border: 1.5px solid ${t.color.lineStrong};
  border-radius: ${t.radius};
  background: ${t.color.raised};
  color: ${t.color.text};
`;

// On wide screens the caption sits beside the examples, on the first baseline.
const row = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${t.space[4]};
  padding: ${t.space[6]};

  & + & {
    border-top: 1px solid ${t.color.line};
  }

  @media (width >= 720px) {
    grid-template-columns: 112px minmax(0, 1fr);
    align-items: baseline;
    gap: ${t.space[6]};
  }

  @media (width < 640px) {
    padding: ${t.space[5]} ${t.space[4]};
  }
`;

const layouts = {
  inline: css`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: ${t.space[3]} ${t.space[4]};
  `,
  columns: css`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
    align-items: start;
    gap: ${t.space[5]} ${t.space[6]};
  `,
  stack: css`
    display: grid;
    gap: ${t.space[3]};
    justify-items: start;
    max-width: 420px;
  `,
  block: css`
    display: grid;
    gap: ${t.space[3]};
    min-width: 0;

    & > p {
      margin: 0;
    }
  `,
};

export type Layout = keyof typeof layouts;

export function Row({ label, layout = 'inline', children }: { label: string; layout?: Layout; children: ReactNode }) {
  return (
    <div className={row}>
      <p className={eyebrow}>{label}</p>
      <div className={layouts[layout]}>{children}</div>
    </div>
  );
}

type Described = ((selection?: never) => unknown) & {
  variantKeys: Readonly<Record<string, readonly string[]>>;
  defaultVariants: Readonly<Record<string, unknown>>;
  slots?: readonly string[];
};

const isBoolean = (keys: readonly string[]) => keys.length === 2 && keys.includes('true') && keys.includes('false');

/** What a recipe takes and gives, read from the recipe itself. */
export function signature(name: string, recipe: Described) {
  const variants = Object.entries(recipe.variantKeys).map(([variant, keys]) =>
    isBoolean(keys) ? `${variant}?: boolean` : `${variant}?: ${keys.map((key) => `'${key}'`).join(' | ')}`,
  );
  const call = `${name}(${variants.length ? `{ ${variants.join(', ')} }` : ''})`;
  return recipe.slots ? `${call} → { ${recipe.slots.join(', ')} }` : `${call} → string`;
}

/** The call that makes a selection, leaving defaults out: `button({ size: 'sm' })`. */
export function callOf(name: string, recipe: Described, selection: Record<string, string>) {
  const picked = Object.entries(selection)
    .filter(([variant, key]) => String(recipe.defaultVariants[variant]) !== key)
    .map(([variant, key]) => (key === 'true' || key === 'false' ? `${variant}: ${key}` : `${variant}: '${key}'`));
  return `${name}(${picked.length ? `{ ${picked.join(', ')} }` : ''})`;
}

const picker = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${t.space[3]} ${t.space[5]};
`;

const pick = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${t.space[2]};
`;

const stage = css`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${t.space[3]};
  min-height: ${t.control.lg};
  min-width: 0;

  & > * {
    min-width: 0;
    max-width: 100%;
  }
`;

/**
 * Pickers for every variant of a recipe, made from its `variantKeys`, the
 * live result, and the call that makes it.
 */
export function Variants({
  name,
  recipe,
  children,
}: {
  name: string;
  recipe: Described;
  children: (selection: Record<string, string | boolean>) => ReactNode;
}) {
  const id = useId();
  const [selection, setSelection] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(recipe.variantKeys).map(([variant, keys]) => [variant, String(recipe.defaultVariants[variant] ?? keys[0])]),
    ),
  );
  const set = (variant: string, key: string) => setSelection((current) => ({ ...current, [variant]: key }));
  const props = Object.fromEntries(
    Object.entries(selection).map(([variant, key]) => [variant, key === 'true' ? true : key === 'false' ? false : key]),
  );

  return (
    <div className={layouts.block}>
      <div className={picker}>
        {Object.entries(recipe.variantKeys).map(([variant, keys]) =>
          isBoolean(keys) ? (
            <label key={variant} className={pick}>
              <Switch checked={selection[variant] === 'true'} onChange={(event) => set(variant, String(event.target.checked))} />
              <span className={eyebrow}>{variant}</span>
            </label>
          ) : (
            <div key={variant} className={pick}>
              <span className={eyebrow} id={`${id}-${variant}`}>
                {variant}
              </span>
              <Segmented size="sm" value={selection[variant]} onValueChange={(key) => set(variant, key)} aria-labelledby={`${id}-${variant}`}>
                {keys.map((key) => (
                  <Segmented.Option key={key} value={key}>
                    {key}
                  </Segmented.Option>
                ))}
              </Segmented>
            </div>
          ),
        )}
      </div>
      <div className={stage}>{children(props)}</div>
      <Code label="Classes">{`import { ${name} } from 'hacker-ui';\n\n${callOf(name, recipe, selection)}`}</Code>
    </div>
  );
}

export type SectionProps = {
  id: string;
  title: string;
  group: string;
  summary: ReactNode;
  /** The React example's source, shown below the demo. */
  code: string;
  /** The recipe's name and the recipe, for its signature. */
  api: readonly [string, Described];
  children: ReactNode;
};

/** One primitive's one home: what it is for, its signature, live examples, and copyable code. */
export function Section({ id, title: name, group, summary, code, api: [apiName, recipe], children }: SectionProps) {
  return (
    <section id={id} className={root} aria-labelledby={`${id}-title`} data-component data-nav>
      <header className={head}>
        <p className={eyebrow}>{group}</p>
        <h2 id={`${id}-title`} className={`${display} ${title}`}>
          {name}
        </h2>
        <p className={lede}>{summary}</p>
        <p className={api}>
          <b>Classes</b>
          {signature(apiName, recipe)}
        </p>
      </header>
      <div className={demo} data-demo>
        {children}
      </div>
      <Code label="React">{snippet(code)}</Code>
    </section>
  );
}
