export function SunfoldMark({ inverse = false }: { inverse?: boolean }) {
  return (
    <svg viewBox="0 0 56 52" width="56" height="52" fill="none" aria-hidden="true">
      <g stroke="#F9A91B" strokeWidth="3.4" strokeLinecap="round">
        <path d="M28 3v4M16.5 6.1l2 3.5M8.1 14.5l3.5 2M39.5 6.1l-2 3.5M47.9 14.5l-3.5 2"/>
      </g>
      <path fill="#FFB624" d="M14 25a14 14 0 0 1 28 0l-14-7z"/>
      <path fill={inverse ? "#86E8C2" : "#009971"} d="M2 33.5 27 21v12L10 42z"/>
      <path fill={inverse ? "#35C79F" : "#075C55"} d="M29 21 54 33.5 46 42l-17-9z"/>
      <path fill={inverse ? "#E2FFF4" : "#063C3F"} d="m13 43 15-7.8L43 43l-15 7.5z"/>
      <path stroke={inverse ? "#073235" : "white"} strokeWidth="1.5" d="m15 26.4 5 10.4M41 26.4l-5 10.4M22 39l12 7M34 39l-12 7"/>
    </svg>
  )
}
