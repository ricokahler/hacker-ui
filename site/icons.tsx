import type { ReactNode } from 'react';

// Line icons on a 16px grid that take the text color.
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      {children}
    </svg>
  );
}

export const Check = () => (
  <Icon>
    <path d="M3 8.5 6.5 12 13 4.5" />
  </Icon>
);

export const Close = () => (
  <Icon>
    <path d="m4 4 8 8m0-8-8 8" />
  </Icon>
);

export const Plus = () => (
  <Icon>
    <path d="M8 3v10M3 8h10" />
  </Icon>
);

export const Download = () => (
  <Icon>
    <path d="M8 2v8.5M4.5 7 8 10.5 11.5 7M3 13.5h10" />
  </Icon>
);

export const Copy = () => (
  <Icon>
    <path d="M5.5 5.5h8v8h-8zM2.5 10.5v-8h8" />
  </Icon>
);

export const Sliders = () => (
  <Icon>
    <path d="M2 5h7m3 0h2M2 11h2m3 0h7" />
    <path d="M9 3.5h3v3H9zM4 9.5h3v3H4z" />
  </Icon>
);

export const Search = () => (
  <Icon>
    <path d="M11 11l3.5 3.5" />
    <circle cx="7" cy="7" r="4.5" />
  </Icon>
);

export const File = () => (
  <Icon>
    <path d="M3.5 1.5h6l3 3v10h-9zM9.5 1.5v3h3" />
  </Icon>
);

export const Folder = () => (
  <Icon>
    <path d="M1.5 3h4.5l1.5 1.5h7v8.5h-13z" />
  </Icon>
);

export const ChevronDown = () => (
  <Icon>
    <path d="m4 6 4 4 4-4" />
  </Icon>
);

export const ChevronRight = () => (
  <Icon>
    <path d="m6 4 4 4-4 4" />
  </Icon>
);
