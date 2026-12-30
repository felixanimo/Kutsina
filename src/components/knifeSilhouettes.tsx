import type { CutPatternKey, IngredientShapeKey } from '../types';

export type KnifeType = 'chefs' | 'santoku' | 'nakiri' | 'cleaver' | 'paring' | 'serrated';

export type MotionFamily =
  | 'push-glide'
  | 'rock-chop'
  | 'halve-fan'
  | 'flat-smash'
  | 'oblique-roll'
  | 'peel-carve';

const PATTERN_KNIFE_FALLBACK: Partial<Record<CutPatternKey, KnifeType>> = {
  tourne: 'paring',
  supreme: 'paring',
  hasselback: 'paring',
  katsuramuki: 'nakiri',
  sengiri: 'nakiri',
  hangetsu: 'nakiri',
  ichogiri: 'nakiri',
  tanzaku: 'nakiri',
  'pai-smash': 'cleaver',
  rangiri: 'santoku',
  'cross-section-sando': 'serrated',
};

export function resolveKnifeType(knife?: string, patternKey?: CutPatternKey): KnifeType {
  // @es:upd:jazz-knives resolve primary blade per technique t=261230-0812Z s=001
  const k = (knife ?? '').toLowerCase().trim();
  const primary = k.split('/')[0]?.trim() ?? k;

  if (primary.includes('bird') || primary.includes('paring') || primary.includes('3.5')) {
    return 'paring';
  }
  if (primary.includes('serrated') || primary.includes('tomato')) {
    return 'serrated';
  }
  if (primary.includes('cleaver') || primary.includes('cai dao')) {
    return 'cleaver';
  }
  if (primary.includes('nakiri') || primary.includes('usuba') || primary.includes('flat vegetable')) {
    return 'nakiri';
  }
  if (primary.includes('santoku')) {
    return 'santoku';
  }
  if (primary.includes('chef') || primary.includes('gyuto') || primary.includes('french')) {
    if (patternKey === 'tourne') return 'paring';
    if (patternKey === 'pai-smash' && k.includes('cleaver')) return 'cleaver';
    if (patternKey === 'cross-section-sando' && k.includes('serrated')) return 'serrated';
    return 'chefs';
  }

  if (k.includes('bird') || k.includes('paring')) return 'paring';
  if (k.includes('serrated')) return 'serrated';
  if (k.includes('cleaver')) return 'cleaver';
  if (k.includes('nakiri') || k.includes('usuba')) return 'nakiri';
  if (k.includes('santoku')) return 'santoku';

  if (patternKey && PATTERN_KNIFE_FALLBACK[patternKey]) {
    return PATTERN_KNIFE_FALLBACK[patternKey]!;
  }
  return 'chefs';
}

export function resolveKnifeLabel(type: KnifeType, patternKey?: CutPatternKey): string {
  switch (type) {
    case 'paring':
      return patternKey === 'tourne' ? "Bird's Beak" : 'Paring';
    case 'santoku':
      return 'Santoku';
    case 'nakiri':
      return patternKey === 'katsuramuki' ? 'Usuba' : 'Nakiri';
    case 'cleaver':
      return 'Cai Dao';
    case 'serrated':
      return 'Serrated';
    default:
      return "8\" Chef's";
  }
}

export function resolveMotionFamily(patternKey: CutPatternKey): MotionFamily {
  switch (patternKey) {
    case 'julienne':
    case 'brunoise':
    case 'tanzaku':
    case 'pont-neuf':
    case 'lozenge':
      return 'push-glide';
    case 'mince-crush':
    case 'paysanne-rounds':
    case 'hangetsu':
    case 'ichogiri':
    case 'cross-section-sando':
      return 'rock-chop';
    case 'pole-to-pole':
    case 'wedges':
    case 'cheek-cube':
    case 'dice-concasse':
      return 'halve-fan';
    case 'pai-smash':
    case 'hasselback':
      return 'flat-smash';
    case 'rangiri':
    case 'bias':
    case 'chiffonade':
    case 'sengiri':
    case 'papaya-shred':
      return 'oblique-roll';
    case 'katsuramuki':
    case 'tourne':
    case 'supreme':
      return 'peel-carve';
    default:
      return 'push-glide';
  }
}

export function KnifeBladeSVG({
  type,
  patternKey,
  bladeGradId,
  handleGradId,
  woodLiteGradId,
  brassGradId,
}: {
  type: KnifeType;
  patternKey?: CutPatternKey;
  bladeGradId: string;
  handleGradId?: string;
  woodLiteGradId?: string;
  brassGradId?: string;
}) {
  const hDark = handleGradId ? `url(#${handleGradId})` : '#322219';
  const hLite = woodLiteGradId ? `url(#${woodLiteGradId})` : '#d3b892';
  const brass = brassGradId ? `url(#${brassGradId})` : '#d4a84f';

  switch (type) {
    case 'cleaver':
      return (
        <g className="knife-silhouette knife-cleaver">
          <path d="M2.5 -46 L29 -46 Q31 -46 31 -43 L31 19 Q31 22 27 22 L2.5 22 Z" fill="#23160B" opacity="0.2" />
          <path
            d="M0 -49 L25.5 -49 Q28 -49 28 -46 L28 17 Q28 20 24.5 20 L0 20 Z"
            fill={`url(#${bladeGradId})`}
            stroke="#3E464D"
            strokeWidth="1.05"
          />
          <path
            d="M17 -48.5 L25.5 -48.5 Q27.5 -48.5 27.5 -45.5 L27.5 17 Q27.5 19.5 24.5 19.5 L17 19.5 Z"
            fill="#565F66"
            fillOpacity="0.26"
          />
          <line x1="4.8" y1="-47" x2="4.8" y2="18.5" stroke="#859099" strokeOpacity="0.45" strokeWidth="0.6" />
          <line x1="1.6" y1="-47" x2="1.6" y2="18" stroke="#FFFFFF" strokeOpacity="0.92" strokeWidth="1.15" />
          <circle cx="21.5" cy="-41.5" r="2.75" fill="#E6D2B2" stroke="#454E56" strokeWidth="0.85" />
          <circle cx="21.5" cy="-41.5" r="3.4" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="0.45" />
          <rect x="7" y="19.5" width="12" height="4.8" rx="1.2" fill={brass} stroke="#6E4E15" strokeWidth="0.7" />
          <rect x="5.8" y="24.2" width="14.4" height="33" rx="6" fill={hDark} stroke="#1B120C" strokeWidth="0.9" />
          <path d="M9.5 27.5 Q10.6 40 9.2 53" fill="none" stroke="#75543F" strokeOpacity="0.48" strokeWidth="0.9" />
          <path d="M15.8 28 Q16.6 40 15.2 53" fill="none" stroke="#180E08" strokeOpacity="0.45" strokeWidth="0.9" />
          <ellipse cx="13" cy="56.2" rx="4.2" ry="1.4" fill={brass} stroke="#6E4E15" strokeWidth="0.6" />
        </g>
      );

    case 'nakiri':
      return (
        <g className="knife-silhouette knife-nakiri">
          <path d="M2.5 -47 L21 -47 Q23 -47 23 -44 L23 18 L2.5 18 Z" fill="#23160B" opacity="0.2" />
          <path
            d="M0 -49 L18 -49 Q20.5 -49 20.5 -46 L20.5 16.5 L0 16.5 Z"
            fill={`url(#${bladeGradId})`}
            stroke="#3D464E"
            strokeWidth="1"
          />
          <path d="M5.6 -48.5 Q7.2 -16 5.4 16" fill="none" stroke="#6E7880" strokeOpacity="0.48" strokeWidth="0.65" />
          <path d="M1.4 -48 L4.9 -48 L4.9 16 L1.4 16 Z" fill="#FFFFFF" fillOpacity="0.34" />
          <line x1="1.3" y1="-47.5" x2="1.3" y2="15.5" stroke="#FFFFFF" strokeOpacity="0.94" strokeWidth="1.05" />
          <rect x="4.8" y="16.2" width="11.2" height="9.2" rx="1.4" fill="#1C1917" stroke="#0C0A09" strokeWidth="0.75" />
          <line x1="6.8" y1="17.5" x2="6.8" y2="24" stroke="#5A5048" strokeOpacity="0.45" strokeWidth="0.8" />
          <rect x="4.6" y="25.2" width="11.6" height="2.4" fill={brass} />
          <rect x="4.8" y="27.6" width="11.2" height="31" rx="2.4" fill={hLite} stroke="#82633D" strokeWidth="0.8" />
          <line x1="7.8" y1="28.5" x2="7.8" y2="57.5" stroke="#F6EBD8" strokeOpacity="0.65" strokeWidth="0.9" />
          <line x1="13" y1="28.5" x2="13" y2="57.5" stroke="#9B7950" strokeOpacity="0.45" strokeWidth="0.8" />
        </g>
      );

    case 'santoku':
      return (
        <g className="knife-silhouette knife-santoku">
          <path d="M2.5 -46 Q17 -43 20 -28 L20 19 L2.5 19 Z" fill="#23160B" opacity="0.2" />
          <path
            d="M0 -49 Q14.5 -45.5 18.2 -29.5 L18.2 17 L0 17 Z"
            fill={`url(#${bladeGradId})`}
            stroke="#3D464E"
            strokeWidth="1"
          />
          <path
            d="M3.8 -46 Q5.8 -37 4.2 -28 Q5.9 -19 4.2 -10 Q5.8 -1 4.2 8 L4.2 16"
            fill="none"
            stroke="#7F8A93"
            strokeOpacity="0.42"
            strokeWidth="0.6"
          />
          <line x1="1.3" y1="-46.5" x2="1.3" y2="16" stroke="#FFFFFF" strokeOpacity="0.93" strokeWidth="1.05" />
          {[-34, -26, -18, -10, -2, 6].map((gy) => (
            <ellipse
              key={gy}
              cx="6.8"
              cy={gy}
              rx="1.65"
              ry="2.65"
              fill="#8D98A1"
              fillOpacity="0.46"
              stroke="#FFFFFF"
              strokeOpacity="0.52"
              strokeWidth="0.4"
            />
          ))}
          <rect x="3.8" y="16.8" width="10.8" height="8.5" rx="1.4" fill="#1F1A17" stroke="#0F0C0A" strokeWidth="0.75" />
          <rect x="3.6" y="25.2" width="11.2" height="2" fill={brass} />
          <rect x="4" y="27.2" width="10.4" height="31" rx="2.5" fill={hLite} stroke="#785836" strokeWidth="0.8" />
          <line x1="6.9" y1="28.2" x2="6.9" y2="57" stroke="#F4E6CE" strokeOpacity="0.58" strokeWidth="0.85" />
          <line x1="11.8" y1="28.2" x2="11.8" y2="57" stroke="#7A5A37" strokeOpacity="0.42" strokeWidth="0.8" />
        </g>
      );

    case 'paring': {
      const isBeak = patternKey === 'tourne';
      return (
        <g className="knife-silhouette knife-paring">
          <path
            d={isBeak ? 'M2.2 -32 Q-3.2 -18 2.2 14 L10.5 14 Q11.5 -16 2.2 -32 Z' : 'M2.2 -35 Q10.5 -24 10.5 14 L2.2 14 Z'}
            fill="#23160B"
            opacity="0.18"
          />
          <path
            d={isBeak ? 'M0 -34.5 Q-4.8 -18 0 12.5 L8.8 12.5 Q10.5 -16 0 -34.5 Z' : 'M0 -36 Q9.5 -24 9.5 12.5 L0 12.5 Z'}
            fill={`url(#${bladeGradId})`}
            stroke="#3E474E"
            strokeWidth="0.95"
          />
          <line x1="1.2" y1="-29" x2="1.2" y2="11" stroke="#FFFFFF" strokeOpacity="0.92" strokeWidth="0.85" />
          <rect x="0.6" y="12.2" width="8.2" height="4.4" rx="1.1" fill={brass} stroke="#6E4E15" strokeWidth="0.65" />
          <path
            d="M1.2 16.6 L8.4 16.6 Q9.6 31 8 44 Q4.8 46.5 1.6 44 Q0.1 31 1.2 16.6 Z"
            fill={hDark}
            stroke="#1B120C"
            strokeWidth="0.8"
          />
          <circle cx="4.8" cy="24" r="1.25" fill={brass} />
          <circle cx="4.8" cy="35.5" r="1.25" fill={brass} />
        </g>
      );
    }

    case 'serrated':
      return (
        <g className="knife-silhouette knife-serrated">
          <path d="M2.2 -46 Q10.5 -41 11.5 -30 L11.5 18 L2.2 18 Z" fill="#23160B" opacity="0.18" />
          <path
            d="M0 -48 Q9.5 -43.5 10.6 -31 L10.6 16 L0 16 L-1.5 12.5 L0 9 L-1.5 5.5 L0 2 L-1.5 -1.5 L0 -5 L-1.5 -8.5 L0 -12 L-1.5 -15.5 L0 -19 L-1.5 -22.5 L0 -26 L-1.5 -29.5 L0 -33 L-1.5 -36.5 L0 -40 L-1.2 -44 Z"
            fill={`url(#${bladeGradId})`}
            stroke="#3E474E"
            strokeWidth="0.95"
          />
          <line x1="2.4" y1="-44" x2="2.4" y2="14.5" stroke="#FFFFFF" strokeOpacity="0.86" strokeWidth="0.9" />
          <line x1="5.2" y1="-40" x2="5.2" y2="14.5" stroke="#7E8891" strokeOpacity="0.4" strokeWidth="0.55" />
          <rect x="0.4" y="16" width="10" height="4.8" rx="1.2" fill={brass} stroke="#6E4E15" strokeWidth="0.65" />
          <path
            d="M1 20.8 L9.8 20.8 Q11.2 38 9.2 54 Q5.4 56.8 1.6 54 Q-0.2 38 1 20.8 Z"
            fill={hDark}
            stroke="#1B120C"
            strokeWidth="0.85"
          />
          <circle cx="5.4" cy="30" r="1.35" fill={brass} />
          <circle cx="5.4" cy="43.5" r="1.35" fill={brass} />
        </g>
      );

    default:
      return (
        <g className="knife-silhouette knife-chefs">
          <path d="M2.5 -49 Q16 -34 18 20 L2.5 20 Z" fill="#23160B" opacity="0.2" />
          <path
            d="M0 -51 Q14.6 -36.5 16.2 18 L0 18 Z"
            fill={`url(#${bladeGradId})`}
            stroke="#3E474E"
            strokeWidth="1"
          />
          <path d="M3.6 -46 Q6.4 -24 5.2 17" fill="none" stroke="#7E8992" strokeOpacity="0.44" strokeWidth="0.6" />
          <line x1="1.3" y1="-47.5" x2="1.3" y2="16.5" stroke="#FFFFFF" strokeOpacity="0.93" strokeWidth="1.1" />
          <path d="M0.3 18 L16 18 L14.4 23.6 L1.5 23.6 Z" fill="#8C979F" stroke="#3F484F" strokeWidth="0.75" />
          <rect x="1.6" y="23.4" width="12.6" height="1.5" fill={brass} />
          <path
            d="M1.8 24.9 L14 24.9 Q16.2 39 14.5 54 Q14.2 58.2 10.6 58.5 Q7.9 58.8 4.4 57.6 Q0.5 56.2 1.2 48 Q2 38 1.8 24.9 Z"
            fill={hDark}
            stroke="#1B120C"
            strokeWidth="0.85"
          />
          <path d="M4.6 27.5 Q5.5 41 4.4 54.5" fill="none" stroke="#765540" strokeOpacity="0.52" strokeWidth="0.95" />
          <circle cx="8" cy="31.5" r="1.55" fill={brass} stroke="#5F4312" strokeWidth="0.4" />
          <circle cx="8.2" cy="41.5" r="1.55" fill={brass} stroke="#5F4312" strokeWidth="0.4" />
          <circle cx="8" cy="51.5" r="1.55" fill={brass} stroke="#5F4312" strokeWidth="0.4" />
        </g>
      );
  }
}

/**
 * Refined editorial Safe-Grip / Anchor zone reticle (Jazz sage + antique brass).
 * Replaces flat cartoon hand clipart so photorealistic macro food stays authentic,
 * legible, and uncluttered across both right-handed and left-handed modes.
 * Local origin (0, 0) = center of safe guiding-finger contact zone on intact produce.
 */
export function GroundedClawHandSVG({ motionFamily }: { motionFamily: MotionFamily }) {
  const isSmash = motionFamily === 'flat-smash';
  const ring = isSmash ? '#D4A84F' : '#355E47';
  const softFill = isSmash ? '#D4A84F' : '#355E47';

  return (
    <g className={`board-grip-reticle${isSmash ? ' is-smash' : ''}`} style={{ pointerEvents: 'none' }}>
      {/* Soft frosted backing ring for instant figure-ground separation over dark OR pale produce */}
      <circle cx="0" cy="0" r="14.5" fill="#FAF6F0" fillOpacity="0.28" />
      <circle cx="0" cy="0" r="14.5" fill={softFill} fillOpacity="0.18" />
      {/* Outer dashed safety perimeter */}
      <circle
        cx="0"
        cy="0"
        r="14.5"
        fill="none"
        stroke="#FAF6F0"
        strokeOpacity="0.82"
        strokeWidth="2.1"
        strokeDasharray="4 3"
      />
      <circle
        cx="0"
        cy="0"
        r="14.5"
        fill="none"
        stroke={ring}
        strokeWidth="1.25"
        strokeDasharray="4 3"
      />
      {/* Crisp inner knuckle-contact point + directional alignment ticks */}
      <circle cx="0" cy="0" r="4.2" fill={ring} stroke="#FAF6F0" strokeWidth="1.35" />
      <line x1="-18.5" y1="0" x2="-10.5" y2="0" stroke={ring} strokeWidth="1.15" strokeLinecap="round" />
      <line x1="10.5" y1="0" x2="18.5" y2="0" stroke={ring} strokeWidth="1.15" strokeLinecap="round" />
      <line x1="0" y1="-18.5" x2="0" y2="-10.5" stroke={ring} strokeWidth="1.15" strokeLinecap="round" />
      <line x1="0" y1="10.5" x2="0" y2="18.5" stroke={ring} strokeWidth="1.15" strokeLinecap="round" />
      {/* Three subtle curved knuckle arc notches indicating tucked fingertips away from blade */}
      {!isSmash && (
        <path
          d="M 7.5 -5.5 A 9.2 9.2 0 0 1 7.5 5.5"
          fill="none"
          stroke="#FAF6F0"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

export function BlueprintBotanicalDetail({
  shapeKey,
  cx,
  cy,
}: {
  shapeKey: IngredientShapeKey;
  cx: number;
  cy: number;
}) {
  switch (shapeKey) {
    case 'onion':
    case 'shallot':
      return (
        <g stroke="#8E6240" strokeOpacity="0.42" fill="none" strokeWidth="1" style={{ pointerEvents: 'none' }}>
          {[18, 32, 46, 60].map((r) => (
            <ellipse key={r} cx={cx} cy={cy} rx={r} ry={r * 1.04} strokeDasharray={r === 60 ? '3 2' : undefined} />
          ))}
        </g>
      );
    case 'tomato':
      return (
        <g fill="#D24E36" fillOpacity="0.32" stroke="#8B2416" strokeOpacity="0.45" strokeWidth="0.9" style={{ pointerEvents: 'none' }}>
          {[0, 120, 240].map((deg) => (
            <ellipse key={deg} cx={cx} cy={cy - 26} rx="18" ry="28" transform={`rotate(${deg} ${cx} ${cy})`} />
          ))}
          <circle cx={cx} cy={cy} r="7" fill="#FAF0E4" fillOpacity="0.65" />
        </g>
      );
    case 'orange':
    case 'lemon':
    case 'kiwi':
      return (
        <g stroke="#FAF6F0" strokeOpacity="0.58" strokeWidth="1.2" fill="none" style={{ pointerEvents: 'none' }}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return <line key={deg} x1={cx} y1={cy} x2={cx + Math.cos(rad) * 68} y2={cy + Math.sin(rad) * 68} />;
          })}
          <circle cx={cx} cy={cy} r="8" fill="#FAF6F0" fillOpacity="0.5" />
        </g>
      );
    case 'carrot':
    case 'daikon':
    case 'cucumber':
    case 'zucchini':
      return (
        <g stroke="#FAF6F0" strokeOpacity="0.46" fill="none" strokeWidth="1" style={{ pointerEvents: 'none' }}>
          <line x1={cx - 116} y1={cy} x2={cx + 116} y2={cy} strokeDasharray="4 3" />
          <path d={`M${cx - 110} ${cy - 12} Q${cx} ${cy - 15} ${cx + 110} ${cy - 6}`} strokeOpacity="0.32" />
          <path d={`M${cx - 110} ${cy + 12} Q${cx} ${cy + 15} ${cx + 110} ${cy + 6}`} strokeOpacity="0.32" />
        </g>
      );
    case 'cabbage':
      return (
        <g stroke="#4E6F36" strokeOpacity="0.38" fill="none" strokeWidth="1" style={{ pointerEvents: 'none' }}>
          <path d={`M${cx} ${cy + 68} Q${cx - 34} ${cy + 20} ${cx - 18} ${cy - 54}`} />
          <path d={`M${cx} ${cy + 68} Q${cx + 34} ${cy + 20} ${cx + 18} ${cy - 54}`} />
          <path d={`M${cx - 56} ${cy + 16} Q${cx} ${cy - 6} ${cx + 56} ${cy + 16}`} />
          <path d={`M${cx - 48} ${cy - 18} Q${cx} ${cy - 38} ${cx + 48} ${cy - 18}`} />
        </g>
      );
    default:
      return null;
  }
}
