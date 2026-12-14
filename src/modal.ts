import { css } from 'flair';
import { slotRecipe } from './recipe.js';
import { t } from './theme.js';

const root = css`
  box-sizing: border-box;
  width: min(560px, 100% - ${t.space[8]});
  max-width: none;
  max-height: min(720px, 100% - ${t.space[16]});
  margin: auto;
  padding: 0;
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius};
  background: ${t.color.raised};
  color: ${t.color.text};
  transition-property: opacity, translate;
  transition-duration: ${t.duration};

  &[open] {
    display: flex;
    flex-direction: column;

    @starting-style {
      opacity: 0;
      translate: 0 8px;
    }
  }

  &::backdrop {
    background: ${t.color.scrim};
    transition: opacity ${t.duration};
  }

  &[open]::backdrop {
    @starting-style {
      opacity: 0;
    }
  }

  :root:has(&:modal) {
    overflow: hidden;
  }
`;

const header = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${t.space[4]};
  padding: ${t.space[4]} ${t.space[5]};
  border-bottom: 1px solid ${t.color.line};

  & > :is(h1, h2, h3, h4) {
    margin: 0;
    font-size: ${t.type.title};
    font-weight: 600;
    line-height: ${t.leading.tight};
  }
`;

const body = css`
  flex: 1 1 auto;
  overflow-y: auto;
  padding: ${t.space[5]};

  & > :first-child {
    margin-top: 0;
  }

  & > :last-child {
    margin-bottom: 0;
  }
`;

const footer = css`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: ${t.space[2]};
  padding: ${t.space[3]} ${t.space[5]};
  border-top: 1px solid ${t.color.line};
`;

/**
 * For `<dialog>`: open it with `showModal()` or `command="show-modal"`, close
 * it with Escape, `close()` or `command="close"`.
 */
export const modal = slotRecipe({
  slots: ['root', 'header', 'body', 'footer'],
  base: { root, header, body, footer },
});
