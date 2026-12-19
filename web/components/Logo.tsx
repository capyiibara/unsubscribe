// 콘센트 로고: app/icon.svg(탭·홈 화면 아이콘)와 같은 그림
export default function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden className="flex-none">
      <rect x="4" y="4" width="56" height="56" rx="20" fill="#cfdae5" stroke="#3a3d42" strokeWidth="4" />
      <rect x="21" y="18" width="5" height="16" rx="1" fill="#37404a" />
      <rect x="38" y="19" width="5" height="12" rx="1" fill="#37404a" />
      <path d="M26.5 48a5.5 5.5 0 0 1 11 0z" fill="#37404a" />
    </svg>
  );
}
