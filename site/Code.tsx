import { css } from 'flair';
import { t } from 'hacker-ui';

const block = css`
  margin: 0;
  padding: ${t.space[4]} ${t.space[6]};
  overflow-x: auto;
  border: 1px solid ${t.color.line};
  border-radius: ${t.radius};
  background: ${t.color.sunken};
  color: ${t.color.text};
  font: ${t.type.small} / ${t.leading.body} ${t.font.mono};
  tab-size: 2;

  @media (width < 640px) {
    padding: ${t.space[4]};
  }
`;

export function Code({ children, className = '' }: { children: string; className?: string }) {
  return (
    <pre className={`${block} ${className}`}>
      <code>{children.trimEnd()}</code>
    </pre>
  );
}
