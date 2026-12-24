import React from 'react';
import { Link } from '../lib/router';

/** Simple crisp paw icon used inside Pawm-style yellow circle badges */
export function PawIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="14.8" r="4.2" />
      <circle cx="6.8" cy="9.8" r="1.95" />
      <circle cx="10.2" cy="6.6" r="1.95" />
      <circle cx="13.8" cy="6.6" r="1.95" />
      <circle cx="17.2" cy="9.8" r="1.95" />
    </svg>
  );
}

/** Playful minimal wing/spark stroke beside centered hero heading */
export function HeroSparkAccent({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="42"
      height="36"
      viewBox="0 0 42 36"
      fill="none"
      aria-hidden="true"
      className={`hidden sm:inline-block shrink-0 ${flip ? '-scale-x-100' : ''}`}
    >
      <path
        d="M5 4C11 10 15 17 17 24"
        stroke="#FFA21A"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M17 10C21 15 24 20 26 26"
        stroke="#FFE500"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M4 18C10 21 14 25 17 30"
        stroke="#111111"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface PawPillProps {
  children: React.ReactNode;
  variant?: 'solid' | 'outline';
  size?: 'md' | 'sm';
  to?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

/**
 * Pawm-style pill button: bright yellow (#FFE500) circular icon badge
 * nested cleanly on the left of a solid black or black-outlined pill.
 */
export function PawPillButton({
  children,
  variant = 'solid',
  size = 'md',
  to,
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  icon,
}: PawPillProps) {
  const heightCls = size === 'sm' ? 'min-h-[44px] py-1 pl-1 pr-4 text-[14px]' : 'min-h-[48px] py-1 pl-1 pr-5 text-[15px]';
  const badgeCls = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  const styleCls =
    variant === 'solid'
      ? 'bg-[#111111] text-[#FFFFFF] hover:bg-[#272727] border border-[#111111]'
      : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#F4EEE1] border border-[#111111]';

  const content = (
    <>
      <span
        className={`${badgeCls} rounded-full bg-[#FFE500] text-[#111111] inline-flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105`}
      >
        {icon ?? <PawIcon className={size === 'sm' ? 'w-4 h-4' : 'w-[18px] h-[18px]'} />}
      </span>
      <span className="font-semibold whitespace-nowrap">{children}</span>
    </>
  );

  const shared = `group inline-flex items-center gap-2.5 rounded-full font-sans transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${heightCls} ${styleCls} ${className}`;

  if (to) {
    return (
      <Link to={to} className={shared}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={shared}>
      {content}
    </button>
  );
}

/** Sleek compact solid black rounded-full "Buy now" pill matching Pawm product cards */
export function BuyNowPill({
  children = 'Buy now',
  onClick,
  to,
  disabled = false,
  className = '',
  ariaLabel,
}: {
  children?: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  to?: string;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
}) {
  const cls = `inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-[#111111] text-[#FFFFFF] hover:bg-[#2C2C2C] text-[14px] font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:bg-[#DDD7C8] disabled:text-[#55585C] disabled:cursor-not-allowed ${className}`;

  if (to) {
    return (
      <Link to={to} aria-label={ariaLabel} className={cls}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cls}
    >
      {children}
    </button>
  );
}
