import { css } from 'flair';
import { modal } from './modal.js';
import { slotRecipe } from './recipe.js';
import { t } from './theme.js';

const side = css`
  width: min(400px, 100% - ${t.space[12]});
  height: 100%;
  max-height: none;
  margin: 0;
  margin-inline-start: auto;
  border-width: 0;
  border-inline-start-width: 1px;
  border-radius: 0;

  &[open] {
    @starting-style {
      translate: ${t.space[6]} 0;
    }
  }
`;

/** A modal that slides in from the side. It has the modal's parts. */
const parts = modal();
export const drawer = slotRecipe({
  slots: modal.slots,
  base: { ...parts, root: `${parts.root} ${side}` },
});
