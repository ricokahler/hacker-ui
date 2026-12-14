import { css } from 'flair';
import { recipe, type RecipeVariants } from './recipe.js';
import { t } from './theme.js';

const base = css`
  overflow-x: auto;
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius};

  & > table {
    width: 100%;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
  }

  & :is(th, td) {
    padding: ${t.space[2]} ${t.space[4]};
    text-align: start;
    vertical-align: top;
    white-space: nowrap;
  }

  & th {
    color: ${t.color.muted};
    font: ${t.font.label};
    letter-spacing: ${t.tracking};
    text-transform: uppercase;
    vertical-align: bottom;
  }

  & thead th {
    padding-block: ${t.space[3]};
    border-bottom: 1px solid ${t.color.line};
  }

  & tbody tr + tr {
    border-top: 1px solid ${t.color.line};
  }

  & caption {
    padding: ${t.space[3]} ${t.space[4]};
    color: ${t.color.muted};
    font-size: ${t.type.small};
    text-align: start;
  }
`;

const striped = css`
  & tbody tr:nth-child(even) {
    background: ${t.color.sunken};
  }

  & tbody tr + tr {
    border-top: 0;
  }
`;

/** For a `<div>` around a native `<table>`: it styles the table and scrolls it sideways when it is too wide. */
export const table = recipe({
  base,
  variants: { striped: { true: striped, false: '' } },
  defaultVariants: { striped: false },
});

export type TableOptions = RecipeVariants<typeof table>;
