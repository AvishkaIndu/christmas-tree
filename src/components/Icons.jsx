// Minimal 1.75px-stroke UI icons (replaces emoji clutter in controls)

const base = (size) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
})

export const IconTree = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M12 3L6.5 11h3L5 18h14l-4.5-7h3L12 3z" />
    <path d="M12 18v3" />
  </svg>
)

export const IconLights = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
    <circle cx="12" cy="12" r="3.5" />
  </svg>
)

export const IconBauble = ({ size = 18 }) => (
  <svg {...base(size)}>
    <circle cx="12" cy="14" r="7" />
    <path d="M10 7V5a2 2 0 0 1 4 0v2" />
    <path d="M5.5 13.5c2 1.2 4.2 1.8 6.5 1.8s4.5-.6 6.5-1.8" />
  </svg>
)

export const IconStar = ({ size = 18 }) => (
  <svg {...base(size)}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
)

export const IconScene = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
)

export const IconGift = ({ size = 18 }) => (
  <svg {...base(size)}>
    <rect x="3" y="8" width="18" height="4" rx="1" />
    <path d="M12 8v13" />
    <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
    <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
  </svg>
)

export const IconMail = ({ size = 18 }) => (
  <svg {...base(size)}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </svg>
)

export const IconShare = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
    <polyline points="16 6 12 2 8 6" />
    <line x1="12" y1="2" x2="12" y2="15" />
  </svg>
)

export const IconMenu = ({ size = 18 }) => (
  <svg {...base(size)}>
    <line x1="4" y1="7" x2="20" y2="7" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17" x2="20" y2="17" />
  </svg>
)

export const IconBack = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M15 18l-6-6 6-6" />
  </svg>
)

export const IconClose = ({ size = 18 }) => (
  <svg {...base(size)}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

export const IconLock = ({ size = 16 }) => (
  <svg {...base(size)}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
)

export const IconList = ({ size = 18 }) => (
  <svg {...base(size)}>
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" />
    <circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" />
    <circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" />
  </svg>
)

export const IconCopy = ({ size = 16 }) => (
  <svg {...base(size)}>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
)

export const IconCheck = ({ size = 16 }) => (
  <svg {...base(size)}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

export const IconEdit = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </svg>
)

export const IconPlus = ({ size = 18 }) => (
  <svg {...base(size)}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)

export const IconHeart = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
)

export const IconSnow = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M12 2v20M4.93 6.93l14.14 10.14M19.07 6.93L4.93 17.07" />
  </svg>
)

export const IconBow = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M12 12c-3-4-8-4-8 0s5 4 8 0z" />
    <path d="M12 12c3-4 8-4 8 0s-5 4-8 0z" />
    <path d="M12 12l-3 7M12 12l3 7" />
  </svg>
)
