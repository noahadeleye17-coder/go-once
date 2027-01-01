import type { Group } from "./types";

// The street in the header. Each building is one kind of visit, and opens its list.
const INK = "#14203a";

function Windows({ x, y, cols, rows, gap = 30, fill = "#fff" }: { x: number; y: number; cols: number; rows: number; gap?: number; fill?: string }) {
  return <>{Array.from({ length: cols * rows }, (_, i) => <rect key={i} x={x + (i % cols) * gap} y={y + Math.floor(i / cols) * 34} width="16" height="20" rx="3" fill={fill} />)}</>;
}

function Sign({ x, y, width, text }: { x: number; y: number; width: number; text: string }) {
  return (
    <g>
      <rect x={x} y={y} width={width} height="34" rx="8" fill={INK} />
      <text x={x + width / 2} y={y + 23} textAnchor="middle" fill="#fff" fontSize="18" fontWeight="700">{text}</text>
    </g>
  );
}

export function Street({ onPick }: { onPick: (group: Group) => void }) {
  const building = (group: Group, label: string, delay: number, move: number, children: React.ReactNode) => (
    <g role="button" tabIndex={0} aria-label={label} className="building" style={{ animationDelay: `${delay}ms` }}
      onClick={() => onPick(group)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onPick(group); } }}>
      <g transform={`translate(${move})`}>{children}</g>
    </g>
  );
  return (
    <svg viewBox="0 0 1600 330" className="street" role="group" aria-label="A street of offices. Pick one.">
      <path d="M0 250 Q160 190 330 236 T700 220 T1200 232 T1600 222 V330 H0z" fill="#f2b61f" />
      {building("health", "Clinic: health visits", 80, -30, <>
        <rect x="70" y="112" width="210" height="178" rx="10" fill="#fff" />
        <rect x="70" y="112" width="210" height="16" rx="8" fill="#ef4b3a" />
        <Windows x={96} y={186} cols={2} rows={2} fill="#bfe3dd" /><Windows x={208} y={186} cols={2} rows={2} fill="#bfe3dd" />
        <rect x="156" y="220" width="38" height="70" rx="6" fill="#ef4b3a" />
        <Sign x={118} y={138} width={114} text="Clinic" />
        <path d="M175 62c-9-14-30-7-27 9 2 11 16 19 27 28 11-9 25-17 27-28 3-16-18-23-27-9z" fill="#ef4b3a" />
      </>)}
      {building("money", "Bank: bank and SIM visits", 120, 0, <>
        <rect x="275" y="118" width="215" height="172" rx="10" fill="#6a4fb3" />
        <path d="M262 122h241l-18-42H280z" fill="#523a96" />
        <rect x="296" y="188" width="62" height="74" rx="8" fill="#fff" /><rect x="306" y="198" width="42" height="24" rx="4" fill="#bfe3dd" />{[306, 322, 338].map((x) => <rect key={x} x={x} y="232" width="10" height="8" rx="2" fill={INK} />)}
        <rect x="384" y="200" width="82" height="90" rx="6" fill="#ffcf3a" /><rect x="423" y="200" width="4" height="90" fill="#6a4fb3" />
        <Sign x={328} y={134} width={110} text="Bank" />
      </>)}
      {building("id", "Town hall: ID and papers", 160, 175, <>
        <path d="M345 128 480 66l135 62z" fill="#0b6b62" />
        <rect x="360" y="128" width="240" height="162" fill="#13877b" />
        {[378, 422, 522, 566].map((x) => <rect key={x} x={x} y="176" width="18" height="102" rx="4" fill="#fff" />)}
        <rect x="458" y="204" width="44" height="86" rx="22" fill={INK} />
        <rect x="350" y="276" width="260" height="14" rx="4" fill="#0b6b62" />
        <Sign x={412} y={134} width={136} text="Town hall" />
      </>)}
      {building("school", "School: exams and NYSC", 200, 0, <>
        <rect x="820" y="150" width="225" height="140" rx="10" fill="#a9c846" />
        <path d="M806 154h253l-34-44H840z" fill="#5f7d1c" />
        <rect x="910" y="62" width="46" height="58" rx="6" fill="#fff" /><circle cx="933" cy="88" r="15" fill={INK} /><path d="M933 79v10l7 4" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" /><path d="M902 66h62l-31-26z" fill="#ef4b3a" />
        <Windows x={840} y={204} cols={2} rows={2} /><Windows x={980} y={204} cols={2} rows={2} />
        <rect x="910" y="214" width="46" height="76" rx="6" fill={INK} />
        <Sign x={873} y={160} width={120} text="School" />
      </>)}
      {building("driving", "Licences: driving visits", 240, 420, <>
        <rect x="660" y="148" width="200" height="142" rx="10" fill={INK} />
        <rect x="680" y="196" width="110" height="94" rx="6" fill="#4a5b82" />
        {[210, 228, 246].map((y) => <rect key={y} x="680" y={y} width="110" height="4" fill={INK} />)}
        <rect x="808" y="214" width="36" height="76" rx="6" fill="#ffcf3a" />
        <g><rect x="682" y="156" width="156" height="34" rx="8" fill="#fff" /><text x="760" y="179" textAnchor="middle" fill={INK} fontSize="18" fontWeight="700">Licences</text></g>
        <g><path d="M690 282c0-16 8-20 22-22l12-16h42l14 16c16 1 20 6 20 22z" fill="#ef4b3a" /><path d="M728 250h16v11h-24zM750 250h13l9 11h-22z" fill="#fff" /><circle cx="715" cy="283" r="10" fill="#0c1426" /><circle cx="776" cy="283" r="10" fill="#0c1426" /></g>
      </>)}
      {building("travel", "Passports: passport and visa visits", 320, 410, <>
        <rect x="910" y="84" width="200" height="206" rx="10" fill="#ff8a70" />
        <Windows x={932} y={148} cols={6} rows={2} gap={28} />
        <rect x="980" y="224" width="60" height="66" rx="6" fill="#fff" /><rect x="1008" y="224" width="4" height="66" fill="#ff8a70" />
        <Sign x={938} y={100} width={144} text="Passports" />
        <rect x="1086" y="22" width="5" height="64" fill={INK} /><path d="M1091 24h52l-12 14 12 14h-52z" fill="#0b6b62" />
      </>)}
      <rect y="290" width="1600" height="40" fill="#e9a910" />
    </svg>
  );
}

/** Home on the left, the office on the right. You walk as you get things ready. */
export function Walk({ done, office }: { done: number; office: string }) {
  return (
    <div className="walk" aria-hidden>
      <svg viewBox="0 0 48 48" className="w-11 shrink-0"><path d="M4 24 24 6l20 18v20H4z" fill="#fff" /><path d="M2 25 24 5l22 20" fill="none" stroke="#ef4b3a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><rect x="19" y="28" width="11" height="16" rx="3" fill={INK} /></svg>
      <div className="relative mx-3 h-11 flex-1">
        <span className="absolute inset-x-0 bottom-1.5 border-b-4 border-dotted border-ink/30" />
        <span className="absolute bottom-1.5 left-0 border-b-4 border-ink transition-[width] duration-500" style={{ width: `${done * 100}%` }} />
        <svg viewBox="0 0 30 44" className="absolute bottom-1 h-10 -translate-x-1/2 transition-[left] duration-500" style={{ left: `${4 + done * 92}%` }}>
          <circle cx="15" cy="7" r="6" fill={INK} /><path d="M9 15h12l2 15H7z" fill="#ef4b3a" /><path d="M12 29 8 42M18 29l4 13" stroke={INK} strokeWidth="4" strokeLinecap="round" /><rect x="19" y="21" width="10" height="9" rx="2" fill="#0b6b62" />
        </svg>
      </div>
      <svg viewBox="0 0 48 48" className="w-11 shrink-0"><title>{office}</title><path d="M3 18 24 5l21 13z" fill="#0b6b62" /><rect x="6" y="18" width="36" height="26" fill="#13877b" />{[10, 18, 27, 35].map((x) => <rect key={x} x={x} y="22" width="4" height="18" rx="1" fill="#fff" />)}</svg>
    </div>
  );
}
