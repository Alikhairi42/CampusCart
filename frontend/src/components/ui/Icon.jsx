export function getIconStyle(size = 'md', tone = 'inherit') {
  const sizes = {
    xs: 'w-3 h-3',     // 12px
    sm: 'w-4 h-4',     // 16px
    md: 'w-5 h-5',     // 20px
    lg: 'w-6 h-6',     // 24px
    xl: 'w-11 h-11',   // 44px
    '2xl': 'w-12 h-12', // 48px
  };

  const tones = {
    inherit: '',
    primary: 'text-primary-600',
    neutral: 'text-neutral-500',
    muted: 'text-neutral-400',
    success: 'text-success-600',
    danger: 'text-danger-600',
    warning: 'text-warning-600',
    white: 'text-white',
  };

  return `shrink-0 ${sizes[size] || sizes.md} ${tones[tone] || ''}`.trim();
}
