import { input, inputSizes } from './input.js';
import { recipe, type VariantProps } from './recipe.js';

/** For `<input>` of any text type. */
export const textInput = recipe({ base: input, variants: { size: inputSizes }, defaultVariants: { size: 'md' } });

export type TextInputOptions = VariantProps<typeof textInput>;
