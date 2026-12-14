import { css } from 'flair';
import { slotRecipe } from './recipe.js';
import { t } from './theme.js';

const root = css`
  display: grid;
  justify-items: start;
  gap: ${t.space[3]};
  box-sizing: border-box;
  padding: ${t.space[8]} ${t.space[6]};
  border: 1px dashed ${t.color.lineStrong};
  border-radius: ${t.radius};
  color: ${t.color.text};
`;

const title = css`
  margin: 0;
  font-size: ${t.type.title};
  font-weight: 650;
  line-height: ${t.leading.tight};
`;

const body = css`
  max-width: 48ch;
  margin: 0;
  color: ${t.color.muted};
`;

const actions = css`
  display: flex;
  flex-wrap: wrap;
  gap: ${t.space[2]};
  margin-top: ${t.space[1]};
`;

/**
 * What a list or a page shows before it has anything: what will be here, why
 * it is empty, and the one action that fills it. The title is a real heading.
 */
export const emptyState = slotRecipe({
  slots: ['root', 'title', 'body', 'actions'],
  base: { root, title, body, actions },
});
