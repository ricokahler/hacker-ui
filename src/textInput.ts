import { input, inputSizes } from './input.js';

export type TextInputOptions = { size?: keyof typeof inputSizes };

/** For `<input>` of any text type. */
export const textInput = ({ size = 'md' }: TextInputOptions = {}) => `${input} ${inputSizes[size]}`;
