// `recipe` and `slotRecipe` with the signatures of Flair's upcoming ones.
// Flair at the pinned commit does not ship them yet; when it does, this file
// becomes `export { recipe, slotRecipe, type ... } from 'flair'`.
//
// Both compose class strings that `css` already returned, so they add no CSS
// and work the same compiled or at run time.

type VariantTable<Value> = Record<string, Record<string, Value>>;

/** `'true' | 'false'` keys also accept a boolean. */
type Choice<Keys> = Keys extends 'true' | 'false' ? Keys | boolean : Keys;

/** A typed pick of one value per variant. Every variant is optional. */
export type Selection<V extends VariantTable<unknown>> = {
  [K in keyof V]?: Choice<keyof V[K] & string>;
};

/** What each variant can be, for tools and pickers that list them. */
export type VariantKeys<V extends VariantTable<unknown>> = { [K in keyof V]: (keyof V[K] & string)[] };

export type RecipeConfig<V extends VariantTable<string>> = {
  base: string;
  variants?: V;
  defaultVariants?: Selection<V>;
  /** Extra classes when every listed variant matches. */
  compoundVariants?: readonly (Selection<V> & { class: string })[];
};

export type Recipe<V extends VariantTable<string>> = ((selection?: Selection<V>) => string) & {
  variantKeys: VariantKeys<V>;
  defaultVariants: Selection<V>;
};

export type SlotRecipeConfig<S extends string, V extends VariantTable<Partial<Record<S, string>>>> = {
  slots: readonly S[];
  base: Partial<Record<S, string>>;
  variants?: V;
  defaultVariants?: Selection<V>;
  compoundVariants?: readonly (Selection<V> & { class: Partial<Record<S, string>> })[];
};

export type SlotRecipe<S extends string, V extends VariantTable<Partial<Record<S, string>>>> = ((
  selection?: Selection<V>,
) => Record<S, string>) & {
  slots: readonly S[];
  variantKeys: VariantKeys<V>;
  defaultVariants: Selection<V>;
};

/** The selection a recipe takes, for typing a wrapper's props. */
export type RecipeVariants<R> = R extends (selection?: infer P) => unknown ? NonNullable<P> : never;

const keyOf = (value: unknown) => (typeof value === 'boolean' ? String(value) : (value as string | undefined));

function resolve<V extends VariantTable<unknown>>(variants: V, defaults: Selection<V>, selection: Selection<V>) {
  const picked: Record<string, string> = {};
  for (const name of Object.keys(variants)) {
    const key = keyOf(selection[name] ?? defaults[name]);
    if (key !== undefined && key in variants[name]) picked[name] = key;
  }
  return picked;
}

const matches = (picked: Record<string, string>, rule: Record<string, unknown>) =>
  Object.entries(rule).every(([name, value]) => name === 'class' || picked[name] === keyOf(value));

const keysOf = <V extends VariantTable<unknown>>(variants: V) =>
  Object.fromEntries(Object.entries(variants).map(([name, values]) => [name, Object.keys(values)])) as VariantKeys<V>;

const join = (classes: (string | undefined)[]) => classes.filter(Boolean).join(' ');

/** One element: its base class, then a class per chosen variant, then matching compounds. */
export function recipe<const V extends VariantTable<string> = {}>(config: RecipeConfig<V>): Recipe<V> {
  const variants = (config.variants ?? {}) as V;
  const defaults = config.defaultVariants ?? {};
  const build = (selection: Selection<V> = {}) => {
    const picked = resolve(variants, defaults, selection);
    return join([
      config.base,
      ...Object.entries(picked).map(([name, key]) => variants[name][key]),
      ...(config.compoundVariants ?? []).filter((rule) => matches(picked, rule)).map((rule) => rule.class),
    ]);
  };
  return Object.assign(build, { variantKeys: keysOf(variants), defaultVariants: defaults });
}

/** Several parts of one component: the same, per part, returned as a map of part to class string. */
export function slotRecipe<const S extends string, const V extends VariantTable<Partial<Record<S, string>>> = {}>(
  config: SlotRecipeConfig<S, V>,
): SlotRecipe<S, V> {
  const variants = (config.variants ?? {}) as V;
  const defaults = config.defaultVariants ?? {};
  const build = (selection: Selection<V> = {}) => {
    const picked = resolve(variants, defaults, selection);
    const layers = [
      config.base,
      ...Object.entries(picked).map(([name, key]) => variants[name][key]),
      ...(config.compoundVariants ?? []).filter((rule) => matches(picked, rule)).map((rule) => rule.class),
    ];
    return Object.fromEntries(config.slots.map((slot) => [slot, join(layers.map((layer) => layer[slot]))])) as Record<
      S,
      string
    >;
  };
  return Object.assign(build, { slots: config.slots, variantKeys: keysOf(variants), defaultVariants: defaults });
}
