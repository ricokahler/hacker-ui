// Flair's recipe and slotRecipe, plus what each recipe can be: its variant
// keys, its defaults and its slots. Flair chooses the classes; this file only
// keeps the config readable at run time, so a picker (the site's workbench)
// or an agent can list the options without a second, hand-written copy.
import {
  recipe as flairRecipe,
  slotRecipe as flairSlotRecipe,
  type Recipe as FlairRecipe,
  type RecipeConfig,
  type SlotClasses,
  type SlotRecipe as FlairSlotRecipe,
  type SlotRecipeConfig,
} from 'flair';

export type { VariantProps } from 'flair';

type Table<C> = { readonly [variant: string]: { readonly [value: string]: C } };

/** Each variant's values, in the order they are written. */
export type VariantKeys<V> = { readonly [P in keyof V]: readonly (keyof V[P] & string)[] };

type Described<V> = {
  readonly variantKeys: VariantKeys<V>;
  readonly defaultVariants: NonNullable<RecipeConfig<V>['defaultVariants']>;
};

export type Recipe<V> = FlairRecipe<V> & Described<V>;
export type SlotRecipe<S extends string, V> = FlairSlotRecipe<S, V> & Described<V> & { readonly slots: readonly S[] };

const keysOf = <V,>(variants: V | undefined) =>
  Object.fromEntries(Object.entries(variants ?? {}).map(([name, values]) => [name, Object.keys(values as object)])) as unknown as VariantKeys<V>;

/** Flair's `recipe`, with its variant keys and defaults attached. */
export const recipe = <V extends Table<string> = {}>(config: RecipeConfig<V>): Recipe<V> =>
  Object.assign(flairRecipe(config), {
    variantKeys: keysOf(config.variants),
    defaultVariants: config.defaultVariants ?? {},
  });

/** Flair's `slotRecipe`, with its slots, variant keys and defaults attached. */
export const slotRecipe = <const S extends string, V extends Table<SlotClasses<S>> = {}>(
  config: SlotRecipeConfig<S, V>,
): SlotRecipe<S, V> =>
  Object.assign(flairSlotRecipe(config), {
    slots: config.slots,
    variantKeys: keysOf(config.variants),
    defaultVariants: config.defaultVariants ?? {},
  });
