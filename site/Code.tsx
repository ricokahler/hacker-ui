import { css } from 'flair';
import { t } from 'hacker-ui';
import { Button } from 'hacker-ui/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Copy } from './icons';

const root = css`
  min-width: 0;
  border: 1.5px solid ${t.color.lineStrong};
  border-radius: ${t.radius};
  background: ${t.color.raised};
  color: ${t.color.text};
`;

const bar = css`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${t.space[2]};
  min-height: ${t.control.md};
  padding: ${t.space[1]} ${t.space[1]} ${t.space[1]} ${t.space[4]};
  border-bottom: 1px dashed ${t.color.line};
`;

const label = css`
  display: flex;
  align-items: center;
  gap: ${t.space[3]};
  min-width: 0;
  color: ${t.color.muted};
  font: ${t.font.label};
  letter-spacing: ${t.tracking};
  text-transform: uppercase;
`;

const pre = css`
  margin: 0;
  padding: ${t.space[4]};
  overflow-x: auto;
  font: ${t.type.small} / ${t.leading.body} ${t.font.mono};
  tab-size: 2;

  &:focus-visible {
    outline-offset: -2px;
  }
`;

const copied = css`
  &[data-copied] {
    color: ${t.color.success};
  }
`;

/** Puts text on the clipboard, falling back to a selection and execCommand where the API is missing or refused. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Selecting the fallback textarea moves focus; give it back afterwards.
    const active = document.activeElement as HTMLElement | null;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const done = document.execCommand('copy');
    area.remove();
    active?.focus();
    return done;
  }
}

export type CodeProps = {
  children: string;
  /** What the code is, in the bar: "React", "tsx", "Classes". */
  label?: ReactNode;
  className?: string;
};

/** Code with a copy button. The copy is exactly the text shown. */
export function Code({ children, label: name = 'Code', className = '' }: CodeProps) {
  const text = children.trimEnd();
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className={`${root} ${className}`} data-code>
      <div className={bar}>
        <span className={label}>{name}</span>
        <Button
          variant="ghost"
          size="sm"
          className={copied}
          data-copied={state === 'copied' || undefined}
          onClick={async () => {
            setState((await copyText(text)) ? 'copied' : 'failed');
            clearTimeout(timer.current);
            timer.current = window.setTimeout(() => setState('idle'), 1600);
          }}
        >
          {state === 'copied' ? <Check /> : <Copy />}
          <span aria-live="polite">{state === 'copied' ? 'Copied' : state === 'failed' ? 'Select to copy' : 'Copy'}</span>
        </Button>
      </div>
      <pre className={pre}>
        <code>{text}</code>
      </pre>
    </div>
  );
}
