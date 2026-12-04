import type { ReactNode } from 'react';

const paths = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7.5" height="9.5" rx="2" />
      <rect x="13.5" y="3" width="7.5" height="5.5" rx="2" />
      <rect x="13.5" y="11.5" width="7.5" height="9.5" rx="2" />
      <rect x="3" y="15.5" width="7.5" height="5.5" rx="2" />
    </>
  ),
  vest: (
    <>
      <path d="M9 3 4.5 6v6l2 1.5V21h11v-7.5l2-1.5V6L15 3l-3 2.5L9 3Z" />
      <path d="M12 6v15" />
    </>
  ),
  sparkles: (
    <>
      <path d="M11 3l1.9 4.6L17.5 9.5l-4.6 1.9L11 16l-1.9-4.6L4.5 9.5l4.6-1.9L11 3Z" />
      <path d="M18.5 14.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4Z" />
      <path d="M8 5.5H5V8a3 3 0 0 0 3 3M16 5.5h3V8a3 3 0 0 1-3 3" />
      <path d="M12 13v4M9 20.5h6" />
    </>
  ),
  front: <path d="M12 20V4M12 4 6 10M12 4l6 6" />,
  back: <path d="M12 4v16M12 20l-6-6M12 20l6-6" />,
  left: <path d="M20 12H4M4 12l6-6M4 12l6 6" />,
  right: <path d="M4 12h16M20 12l-6-6M20 12l-6 6" />,
  battery: (
    <>
      <rect x="2" y="7.5" width="17" height="9" rx="2.5" />
      <path d="M22 10.5v3" />
    </>
  ),
  charge: <path d="M13.5 2 5 13.5h5.2L9.4 22 19 10h-5.4l-.1-8Z" />,
  camera: (
    <>
      <path d="M3 8.5h4l2-3h6l2 3h4v11H3v-11Z" />
      <circle cx="12" cy="13.5" r="3.2" />
    </>
  ),
  thermometer: (
    <>
      <path d="M10 13.5V5.5a2 2 0 1 1 4 0v8" />
      <path d="M12 13.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
      <path d="M12 10v7" />
    </>
  ),
  flame: (
    <path d="M12 22a6.5 6.5 0 0 0 6.5-6.5C18.5 10.5 12 2 12 2S5.5 10.5 5.5 15.5A6.5 6.5 0 0 0 12 22Zm0-3.5a2 2 0 0 0 2-2c0-1.6-2-4-2-4s-2 2.4-2 4a2 2 0 0 0 2 2Z" />
  ),
  water: (
    <>
      <path d="M3 8.5c2 0 2 1.8 4 1.8s2-1.8 4-1.8 2 1.8 4 1.8 2-1.8 4-1.8" />
      <path d="M3 14.2c2 0 2 1.8 4 1.8s2-1.8 4-1.8 2 1.8 4 1.8 2-1.8 4-1.8" />
      <path d="M3 19.9c2 0 2 1.8 4 1.8s2-1.8 4-1.8 2 1.8 4 1.8 2-1.8 4-1.8" />
    </>
  ),
  droplet: <path d="M12 3s6 6.6 6 10.8a6 6 0 1 1-12 0C6 9.6 12 3 12 3Z" />,
  mountain: (
    <>
      <path d="M3 20 9 8l4 7 2-3 6 8H3Z" />
      <path d="m7.5 11.5 1.5 2 1.5-2" />
    </>
  ),
  gps: (
    <>
      <path d="M12 21s7-6.4 7-11a7 7 0 1 0-14 0c0 4.6 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  signal: <path d="M4.5 20v-4M9.5 20v-7M14.5 20V9.5M19.5 20V4" />,
  volume: (
    <>
      <path d="M4 9.5h3.5L13 5.5v13L7.5 14.5H4v-5Z" />
      <path d="M16.5 9a4.5 4.5 0 0 1 0 6" />
      <path d="M19 6.5a8 8 0 0 1 0 11" />
    </>
  ),
  vibrate: (
    <>
      <rect x="8" y="4" width="8" height="16" rx="2.5" />
      <path d="M4 9v6M20 9v6" />
    </>
  ),
  led: (
    <>
      <circle cx="12" cy="12" r="3.4" />
      <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3 2.5 20h19L12 3Z" />
      <path d="M12 9v5M12 17.2v.1" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.3 2.7 2.7L16.2 9.5" />
    </>
  ),
  play: <path d="M8 5.5v13l11-6.5-11-6.5Z" />,
  refresh: (
    <>
      <path d="M20 12a8 8 0 1 1-2.4-5.7" />
      <path d="M20 4v5h-5" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  install: (
    <>
      <path d="M12 3v12M7.5 11 12 15.5 16.5 11" />
      <path d="M4 16.5V21h16v-4.5" />
    </>
  ),
  chip: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="2" />
      <path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l8 3.4V12c0 5-8 9-8 9s-8-4-8-9V6.4L12 3Z" />
      <path d="m8.5 12 2.4 2.4 4.6-4.8" />
    </>
  ),
  sliders: (
    <>
      <path d="M4 7.5h5.5M14.5 7.5H20M4 16.5h8.5M17.5 16.5H20" />
      <circle cx="12" cy="7.5" r="2.4" />
      <circle cx="15" cy="16.5" r="2.4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  wifi: (
    <>
      <path d="M3.5 9a13 13 0 0 1 17 0M6.8 12.6a8.4 8.4 0 0 1 10.4 0M10 16.2a4 4 0 0 1 4 0" />
      <path d="M12 19.5v.1" />
    </>
  ),
  magnet: (
    <>
      <path d="M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4H6Z" />
      <path d="M10 4h4M10 4v2M14 4v2" />
    </>
  ),
  arrowRight: <path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5" />,
  layers: (
    <>
      <path d="m12 3 8.5 4.5L12 12 3.5 7.5 12 3Z" />
      <path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 17l8.5 4.5L20.5 17" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.8" />
      <path d="M4.5 20.5c.7-3.6 3.8-5.5 7.5-5.5s6.8 1.9 7.5 5.5" />
    </>
  ),
  accessibility: (
    <>
      <circle cx="12" cy="4.5" r="1.8" />
      <path d="M5 8.5l7 1.5 7-1.5M12 10v5M12 15l-3.5 6M12 15l3.5 6" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.8v.1" />
    </>
  ),
  flask: (
    <>
      <path d="M9 3h6M10 3v6L4.8 18.6A2 2 0 0 0 6.6 21.6h10.8a2 2 0 0 0 1.8-3L14 9V3" />
      <path d="M7 15h10" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M5.2 18.8l1.4-1.4M17.4 6.6l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />,
  device: (
    <>
      <rect x="3" y="4" width="13" height="10" rx="2" />
      <path d="M6.5 20h6M9.5 14v6" />
      <rect x="17" y="9" width="4.5" height="11" rx="1.6" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof paths;

interface IconProps {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function Icon({ name, size = 24, strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {paths[name]}
    </svg>
  );
}
