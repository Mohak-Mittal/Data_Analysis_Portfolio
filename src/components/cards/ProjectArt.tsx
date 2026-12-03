import type { Project } from '../../types';

const n = Array.from({ length: 48 }, (_, i) => ((i * 73 + 19) % 101) / 101);

/** Abstract generative cover. It is decoration, not a screenshot and not data. */
export function ProjectArt({ motif }: { motif: Project['motif'] }) {
  return (
    <svg className={`art art-${motif}`} viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`g-${motif}`} gradientUnits="userSpaceOnUse" x1="0" y1="240" x2="400" y2="0"><stop offset="0" stopColor="#55318B" /><stop offset=".55" stopColor="#9B5CFF" /><stop offset="1" stopColor="#C6A4FF" /></linearGradient>
        <radialGradient id={`r-${motif}`}><stop offset="0" stopColor="#7138D8" stopOpacity=".55" /><stop offset="1" stopColor="#7138D8" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="280" cy="70" rx="240" ry="190" fill={`url(#r-${motif})`} />
      <g stroke={`url(#g-${motif})`} fill="none">
        {motif === 'bars' && n.slice(0, 16).map((v, i) => <g key={i} className="art-el" style={{ transitionDelay: `${i * 18}ms` }}><path d={`M${40 + i * 21} 205v${-30 - v * 125}`} strokeWidth="9" opacity={0.35 + v * 0.65} /></g>)}
        {motif === 'lines' && [0, 1, 2, 3, 4, 5, 6].map((k) => <path key={k} className="art-el" opacity={1 - k * 0.12} strokeWidth="1.4" d={`M-10 ${90 + k * 18} C90 ${20 + k * 30} 160 ${230 - k * 14} 250 ${110 + k * 9} S360 ${40 + k * 22} 420 ${70 + k * 15}`} />)}
        {motif === 'grid' && Array.from({ length: 11 }, (_, i) => <g key={i} opacity=".8"><path d={`M${200 + (i - 5) * 14} 70L${200 + (i - 5) * 66} 250`} /><path d={`M${130 - i * 18} ${80 + i * i * 1.6}H${270 + i * 18}`} />{i % 2 === 0 && <path className="art-el" strokeWidth="6" d={`M${70 + i * 27} ${175 - n[i]! * 20}v${-20 - n[i + 9]! * 90}`} />}</g>)}
        {motif === 'scatter' && n.map((v, i) => <circle key={i} className="art-el" style={{ transitionDelay: `${i * 6}ms` }} cx={30 + i * 7.3} cy={200 - i * 3 + (n[(i * 7) % 48]! - 0.5) * 80} r={1.5 + v * 5} opacity={0.4 + v * 0.6} />)}
        {motif === 'orbit' && [0, 1, 2, 3, 4].map((k) => <g key={k} className="art-el"><ellipse cx="230" cy="120" rx={30 + k * 34} ry={12 + k * 17} transform={`rotate(${-18 + k * 4} 230 120)`} opacity={1 - k * 0.17} /><circle cx={230 + (30 + k * 34) * Math.cos(k * 2)} cy={120 + (12 + k * 17) * Math.sin(k * 2)} r="4" fill="#C6A4FF" /></g>)}
      </g>
    </svg>
  );
}
