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

export const Sun = () => (
  <Icon>
    <circle cx="8" cy="8" r="2.75" />
    <path d="M8 1.5v1.75M8 12.75v1.75M1.5 8h1.75M12.75 8h1.75M3.4 3.4l1.25 1.25M11.35 11.35l1.25 1.25M3.4 12.6l1.25-1.25M11.35 4.65l1.25-1.25" />
  </Icon>
);

export const Moon = () => (
  <Icon>
    <path d="M13.5 9.75A5.75 5.75 0 0 1 6.25 2.5a5.75 5.75 0 1 0 7.25 7.25Z" />
  </Icon>
);

export const Monitor = () => (
  <Icon>
    <path d="M1.75 2.75h12.5v8H1.75zM5.5 14h5M8 10.75V14" />
  </Icon>
);

export const MenuIcon = () => (
  <Icon>
    <path d="M2 4h12M2 8h12M2 12h12" />
  </Icon>
);

export const ArrowRight = () => (
  <Icon>
    <path d="M2.5 8h10M9 4.5 12.5 8 9 11.5" />
  </Icon>
);
