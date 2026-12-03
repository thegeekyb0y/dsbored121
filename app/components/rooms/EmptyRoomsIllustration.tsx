interface EmptyRoomsIllustrationProps {
  className?: string;
}

/**
 * Line-art empty room: one student at a desk with a laptop timer and two
 * dashed seats waiting for someone. Strokes use currentColor so the hero panel
 * controls the contrast in both themes.
 */
export function EmptyRoomsIllustration({
  className,
}: EmptyRoomsIllustrationProps) {
  return (
    <svg
      viewBox="0 0 480 300"
      role="img"
      aria-label="A student studying at a desk with two empty seats"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="4.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Desk */}
      <path d="M52 200h376" />
      <path d="M78 200v56M402 200v56" />
      <path d="M78 256h-10M402 256h10" />

      {/* Seated student */}
      <circle cx="148" cy="92" r="19" />
      <path d="M148 111v50" />
      <path d="M148 128l38 26" />
      <path d="M148 128l-26 22" />
      <path d="M148 161l-20 39" />
      <path d="M148 161l24 39" />
      <path d="M109 146v54h48" />
      <path d="M109 200h-14" />

      {/* Laptop on the desk */}
      <path d="M188 190h88l10 10H178z" />
      <rect x="198" y="132" width="68" height="46" rx="7" />
      <path d="M232 160v18" />
      <g stroke="none" fill="currentColor" fontFamily="ui-monospace, monospace">
        <text x="232" y="161" textAnchor="middle" fontSize="13">
          00:00
        </text>
      </g>

      {/* Empty seats */}
      <g strokeDasharray="10 12">
        <path d="M318 200v-44h52v44" />
        <path d="M328 156v44M360 156v44" />
        <path d="M384 200v-44h52v44" />
        <path d="M394 156v44M426 156v44" />
      </g>

      <g>
        <circle cx="344" cy="112" r="16" />
        <path d="M344 104v16M336 112h16" />
        <circle cx="410" cy="112" r="16" />
        <path d="M410 104v16M402 112h16" />
      </g>

      {/* A quiet plant on the desk */}
      <path d="M74 200v-26" />
      <path d="M74 182c-12-2-18-10-20-20 12 1 20 8 20 20Z" />
      <path d="M74 186c12-3 18-11 20-21-12 1-20 9-20 21Z" />
    </svg>
  );
}
