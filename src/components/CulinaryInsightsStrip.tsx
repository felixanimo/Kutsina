import React, { useId, useState } from 'react';
import { Compass, Flame } from 'lucide-react';
import type { CutPatternKey } from '../types';

export interface CulinaryInsightsStripProps {
  patternKey: CutPatternKey;
  bladeAngleDeg: number;
  knife: string;
  motion: string;
  targetMm: string;
}

type HeatProfile = 'sear' | 'simmer' | 'crisp' | 'emulsify';

interface HeatComparison {
  heatProfile: HeatProfile;
  heatLabel: string;
  thisCutHeadline: string;
  thisCutDetail: string;
  mistakeHeadline: string;
  mistakeDetail: string;
}

const HEAT_INSIGHTS: Record<CutPatternKey, HeatComparison> = {
  julienne: {
    heatProfile: 'sear',
    heatLabel: 'Flash-cook & Crisp',
    thisCutHeadline: 'Uniform 3 mm matchsticks cook in seconds',
    thisCutDetail:
      'Thin, identical cross-sections heat through simultaneously in a wok or bright dressing without turning limp.',
    mistakeHeadline: 'Mixed thick & thin batons',
    mistakeDetail:
      'Paper-thin slivers scorch or wilt before chunky strips soften, leaving half the garnish raw and half soggy.',
  },
  brunoise: {
    heatProfile: 'emulsify',
    heatLabel: 'Aromatic Melt',
    thisCutHeadline: 'Tiny 3 mm cubes melt cleanly into sauce',
    thisCutDetail:
      'High surface-to-volume ratio releases aromatics evenly and suspends cleanly in broths, stocks, and glazes.',
    mistakeHeadline: 'Crushed or ragged mince',
    mistakeDetail:
      'Ragged bruising leaks water into the pan so aromatics steam and bitter out instead of sweating gently.',
  },
  rangiri: {
    heatProfile: 'simmer',
    heatLabel: 'Deep Braise Absorption',
    thisCutHeadline: 'Broad oblique faces drink up broth',
    thisCutDetail:
      'Rolling 90° between diagonal cuts yields equal-weight chunks with wide angled surfaces that absorb dashi without losing corners.',
    mistakeHeadline: 'Flat coins or random cubes',
    mistakeDetail:
      'Thin ends overcook into mush while thick centers stay chalky during a 30-minute simmer.',
  },
  bias: {
    heatProfile: 'sear',
    heatLabel: 'High-Heat Blister',
    thisCutHeadline: 'Tapered ends sear while centers stay crisp',
    thisCutDetail:
      'Diagonal geometry exposes inner vascular chambers to oil and broth fast, locking vibrant color and snap.',
    mistakeHeadline: 'Blunt 90° cross-chops',
    mistakeDetail:
      'Thick cylindrical pellets resist seasoning penetration and require longer heat that dulls green crunch.',
  },
  'pole-to-pole': {
    heatProfile: 'simmer',
    heatLabel: 'Silky Caramelization',
    thisCutHeadline: 'Intact lengthwise fibers hold structure',
    thisCutDetail:
      'Slicing along the grain keeps cell walls intact for slow 45-minute caramelization without disintegrating.',
    mistakeHeadline: 'Cross-grain equatorial rings',
    mistakeDetail:
      'Severed vertical cells dump moisture and collapse into jammy paste long before deep amber sweetness develops.',
  },
  chiffonade: {
    heatProfile: 'crisp',
    heatLabel: 'Aromatic Ribbon',
    thisCutHeadline: 'Clean single-draw ribbons stay vivid green',
    thisCutDetail:
      'One gliding stroke severs leaf cells cleanly so essential oils lift into aroma rather than oxidizing on the board.',
    mistakeHeadline: 'Sawing or heavy chopping',
    mistakeDetail:
      'Crushed cell walls blacken within minutes and stain the cutting board with bitter chlorophyll.',
  },
  sengiri: {
    heatProfile: 'crisp',
    heatLabel: 'Featherlight Crunch',
    thisCutHeadline: '1 mm wisps trap air and dressing',
    thisCutDetail:
      'Ultra-fine parallel shreds turn crisp and fluffy in an ice bath, pairing cleanly against rich fried katsu.',
    mistakeHeadline: 'Coarse 4 mm slaw strips',
    mistakeDetail:
      'Thick cabbage ribs feel waxy and chew heavily instead of refreshing the palate.',
  },
  'cheek-cube': {
    heatProfile: 'crisp',
    heatLabel: 'Clean Raw Jewel',
    thisCutHeadline: 'Sharp-edged cubes hold bright juice',
    thisCutDetail:
      'Scoring to the skin without piercing keeps ripe fruit cubes tidy so they toss into ceviche without bruising.',
    mistakeHeadline: 'Peeling then squeezing slices',
    mistakeDetail:
      'Handling slippery peeled flesh crushes delicate fibers and floods the bowl with cloudy juice.',
  },
  'mince-crush': {
    heatProfile: 'emulsify',
    heatLabel: 'Instant Oil Infusion',
    thisCutHeadline: 'Controlled crush unlocks allicin cleanly',
    thisCutDetail:
      'A flat smash loosens skin and opens aroma cells evenly so garlic perfumes oil gently before browning.',
    mistakeHeadline: 'Uneven large & micro shards',
    mistakeDetail:
      'Dust-fine fragments burn bitter in hot oil seconds before larger chunks even turn golden.',
  },
  'paysanne-rounds': {
    heatProfile: 'simmer',
    heatLabel: 'Even Layer Bake',
    thisCutHeadline: 'Matched thickness roasts in unison',
    thisCutDetail:
      'Consistent flat rounds stack neatly for ratatouille or caprese so heat travels evenly from edge to center.',
    mistakeHeadline: 'Wedged, lopsided discs',
    mistakeDetail:
      'Thin rims char black while thick shoulders remain firm and under-seasoned.',
  },
  wedges: {
    heatProfile: 'simmer',
    heatLabel: 'Hearty Broth Hold',
    thisCutHeadline: 'Skin-on radial wedges resist breaking',
    thisCutDetail:
      'Natural radial curvature anchors flesh to skin or core, surviving bubbling stews or brisk roasting.',
    mistakeHeadline: 'Small peeled dice in long braises',
    mistakeDetail:
      'Unanchored cubes dissolve into cloudy starch or tomato pulp before meat turns tender.',
  },
  'cross-section-sando': {
    heatProfile: 'crisp',
    heatLabel: 'Clean Showcase Slice',
    thisCutHeadline: 'Single decisive draw keeps cream sharp',
    thisCutDetail:
      'Oriented fruit cut with a chilled, wiped blade reveals crisp cross-section geometry against whipped cream.',
    mistakeHeadline: 'Pressing downward with a dull edge',
    mistakeDetail:
      'Downward compression squashes milk bread and drags berry juice into muddy streaks.',
  },
  'dice-concasse': {
    heatProfile: 'crisp',
    heatLabel: 'Dry, Crisp Spoonful',
    thisCutHeadline: 'Seeded even dice keep salsa bright',
    thisCutDetail:
      'Firm perimeter flesh holds tidy corners so every scoop carries balanced tomato, onion, and lime.',
    mistakeHeadline: 'Mashing wet seed gel with flesh',
    mistakeDetail:
      'Excess liquid dilutes salt and acid, turning fresh pico de gallo watery within ten minutes.',
  },
  'papaya-shred': {
    heatProfile: 'crisp',
    heatLabel: 'Mortar-Ready Strands',
    thisCutHeadline: 'Hand-scored strands stay fibrous & snappy',
    thisCutDetail:
      'Lengthwise hack-and-shave strips stay resilient when pounded in a mortar, clinging to lime-chili dressing.',
    mistakeHeadline: 'Box-grated mushy shreds',
    mistakeDetail:
      'Torn grated fibers turn limp immediately under salt and lose their signature Som Tum crunch.',
  },
  hangetsu: {
    heatProfile: 'simmer',
    heatLabel: 'Quick Miso Tender',
    thisCutHeadline: 'Half-moon flats soften quickly & evenly',
    thisCutDetail:
      'Consistent 5 mm half-moons cook through at the same pace as miso broth reaches a gentle simmer.',
    mistakeHeadline: 'Thick full rounds',
    mistakeDetail:
      'Heavy discs stay crisp at the center long after delicate miso aromatics begin to boil off.',
  },
  ichogiri: {
    heatProfile: 'simmer',
    heatLabel: 'Spoon-Sized Simmer',
    thisCutHeadline: 'Ginkgo quarters fit comfortably on a spoon',
    thisCutDetail:
      'Quartering wide roots trims cook time in half while giving soup an unmistakable delicate texture.',
    mistakeHeadline: 'Irregular chunky blocks',
    mistakeDetail:
      'Oversized cubes force longer boiling that turns delicate broth cloudy.',
  },
  tanzaku: {
    heatProfile: 'crisp',
    heatLabel: 'Rapid Pickle Brine',
    thisCutHeadline: 'Flat 2 mm rectangles cure in minutes',
    thisCutDetail:
      'Thin wide dominoes expose maximum flat face to rice vinegar so sunomono seasons cleanly without losing snap.',
    mistakeHeadline: 'Thick batons in quick pickles',
    mistakeDetail:
      'Brine coats only the outside while the core tastes raw and unseasoned.',
  },
  'pai-smash': {
    heatProfile: 'emulsify',
    heatLabel: 'Craggy Dressing Grip',
    thisCutHeadline: 'Fractured crags trap chili oil & black vinegar',
    thisCutDetail:
      'A 0° flat smash opens porous natural fault lines along cucumber flesh that cling to dressing far better than slick cuts.',
    mistakeHeadline: 'Smooth knife-sliced discs',
    mistakeDetail:
      'Glassy cut surfaces shed oil and vinegar straight to the bottom of the serving plate.',
  },
  supreme: {
    heatProfile: 'crisp',
    heatLabel: 'Zero-Pith Sweetness',
    thisCutHeadline: 'Pure juice vesicles with no bitter membrane',
    thisCutDetail:
      'Slicing flush between pith walls isolates sweet tender segments that elevate delicate salads and tarts.',
    mistakeHeadline: 'Hand-peeled fibrous wedges',
    mistakeDetail:
      'Chewy white pith introduces astringency and disrupts clean mouthfeel.',
  },
  lozenge: {
    heatProfile: 'sear',
    heatLabel: 'Wok Char & Snap',
    thisCutHeadline: '45° diamond facets sear fast in hot oil',
    thisCutDetail:
      'Matched diamond panels tumble evenly with cashews and chilies, blistering lightly on tapered tips.',
    mistakeHeadline: 'Uneven jagged strips',
    mistakeDetail:
      'Random pieces crowd the wok floor, dropping pan temperature and steaming instead of searing.',
  },
  hasselback: {
    heatProfile: 'sear',
    heatLabel: 'Crisp Fan & Creamy Base',
    thisCutHeadline: 'Accordion slots crisp while base stays lush',
    thisCutDetail:
      'Stopping 5 mm above the board creates dozens of butter-basted fins over a tender unified potato core.',
    mistakeHeadline: 'Slicing through or spacing too wide',
    mistakeDetail:
      'Cut-through slices collapse flat; thick gaps bake leathery instead of lacy and golden.',
  },
  'pont-neuf': {
    heatProfile: 'sear',
    heatLabel: 'Crisp Crust · Fluffy Core',
    thisCutHeadline: '12 mm square batons deliver ideal fry ratio',
    thisCutDetail:
      'True square corners crisp deeply in oil while the generous interior steams into pillowy mashed-potato softness.',
    mistakeHeadline: 'Tapered shoestring off-cuts',
    mistakeDetail:
      'Thin tips over-brown before stout middles finish cooking through.',
  },
  katsuramuki: {
    heatProfile: 'crisp',
    heatLabel: 'Translucent Ribbon',
    thisCutHeadline: 'Continuous 1 mm sheet curls crisp on ice',
    thisCutDetail:
      'Rotary shaving preserves unbroken lengthwise cellulose for lacy sashimi tsuma with delicate crunch.',
    mistakeHeadline: 'Thick jagged peels',
    mistakeDetail:
      'Stiff, opaque strips snap instead of curling and overpower delicate raw fish.',
  },
  tourne: {
    heatProfile: 'simmer',
    heatLabel: 'Uniform Butter Glaze',
    thisCutHeadline: 'Seven-sided barrels glaze without bruised corners',
    thisCutDetail:
      'Rounded, equal-mass footballs tumble smoothly in a reduced butter-stock emulsion without chipping.',
    mistakeHeadline: 'Sharp-angled random chunks',
    mistakeDetail:
      '90° corners chip off into the glaze and cook faster than bulky cores.',
  },
};

function angleClassification(deg: number): {
  mode: 'flat' | 'shallow' | 'oblique' | 'drop';
  tag: string;
  tip: string;
} {
  if (deg <= 5) {
    return {
      mode: 'flat',
      tag: `${deg}° Flat Smash`,
      tip: 'Lay the blade flat parallel to the board, edge pointing away, and press firmly with the heel of your palm.',
    };
  }
  if (deg <= 28) {
    return {
      mode: 'shallow',
      tag: `${deg}° Shallow Glide`,
      tip: 'Keep a low grazing bevel so the edge skims cleanly under skin or along thin curved contours.',
    };
  }
  if (deg <= 70) {
    return {
      mode: 'oblique',
      tag: `${deg}° Oblique Bias`,
      tip: 'Tilt the spine smoothly away from vertical while bracing the produce firmly with curled claw fingertips.',
    };
  }
  return {
    mode: 'drop',
    tag: `${deg}° Straight Drop`,
    tip: 'Keep the blade face flush against your middle claw knuckle so every slice lands plumb and parallel.',
  };
}

export const CulinaryInsightsStrip: React.FC<CulinaryInsightsStripProps> = ({
  patternKey,
  bladeAngleDeg,
  knife,
  motion,
  targetMm,
}) => {
  const [openTab, setOpenTab] = useState<'angle' | 'heat' | null>(null);
  const panelId = useId();

  const toggle = (tab: 'angle' | 'heat') => {
    setOpenTab((prev) => (prev === tab ? null : tab));
  };

  const angleInfo = angleClassification(bladeAngleDeg);
  const heatInfo = HEAT_INSIGHTS[patternKey];

  // Geometry for side-elevation blade angle SVG (origin of blade contact at (185, 114))
  const contactX = 185;
  const contactY = 114;
  const clampedDeg = Math.max(0, Math.min(90, bladeAngleDeg));
  const rad = (clampedDeg * Math.PI) / 180;
  const bladeLen = 78;
  // Angle measured upward from board (0° = horizontal right-to-left flat over produce, 90° = straight vertical)
  const spineX =
    angleInfo.mode === 'flat' ? contactX + 74 : contactX + Math.cos(rad) * bladeLen;
  const spineY =
    angleInfo.mode === 'flat' ? 76 : contactY - Math.sin(rad) * bladeLen;

  // Arc path from board horizontal up to blade line
  const arcR = 30;
  const arcEndX = contactX + Math.cos(rad) * arcR;
  const arcEndY = contactY - Math.sin(rad) * arcR;

  return (
    <div className="cins-wrap">
      <div className="cins-bar" role="toolbar" aria-label="Culinary technique insights">
        <span className="cins-bar-label">Insights</span>
        <div className="cins-pills">
          <button
            type="button"
            className={`cins-pill ${openTab === 'angle' ? 'is-open' : ''}`}
            onClick={() => toggle('angle')}
            aria-expanded={openTab === 'angle'}
            aria-controls={`${panelId}-panel`}
          >
            <Compass size={14} aria-hidden="true" />
            <span>Blade Angle</span>
            <span className="cins-pill-meta">{bladeAngleDeg}°</span>
          </button>

          <button
            type="button"
            className={`cins-pill ${openTab === 'heat' ? 'is-open' : ''}`}
            onClick={() => toggle('heat')}
            aria-expanded={openTab === 'heat'}
            aria-controls={`${panelId}-panel`}
          >
            <Flame size={14} aria-hidden="true" />
            <span>Heat &amp; Texture</span>
          </button>
        </div>
      </div>

      {openTab === 'angle' ? (
        <div
          id={`${panelId}-panel`}
          className="cins-panel cins-angle-panel"
          role="region"
          aria-label="Blade angle side elevation"
        >
          <div className="cins-diagram-box">
            <svg
              className="cins-svg"
              viewBox="0 0 340 144"
              role="img"
              aria-label={`Side elevation showing ${angleInfo.tag} against cutting board and produce`}
            >
              {/* Butcher block cross section */}
              <rect
                x="14"
                y="114"
                width="312"
                height="20"
                rx="4"
                className="cins-svg-board"
              />
              <line x1="22" y1="124" x2="318" y2="124" className="cins-svg-grain" />

              {/* Produce profile resting on board */}
              <path
                d="M118 114 C118 88, 136 82, 166 82 C196 82, 214 89, 214 114 Z"
                className="cins-svg-produce"
              />

              {/* Claw hand / palm cue */}
              {angleInfo.mode === 'flat' ? (
                <g>
                  {/* Flat palm pressing down over flat blade */}
                  <rect
                    x="142"
                    y="72"
                    width="82"
                    height="7"
                    rx="2"
                    className="cins-svg-blade"
                  />
                  {/* Downward palm force arrows */}
                  <line x1="183" y1="36" x2="183" y2="62" className="cins-svg-arc" />
                  <polyline points="177,56 183,63 189,56" fill="none" className="cins-svg-arc" />
                  <text x="183" y="28" textAnchor="middle" className="cins-svg-label">
                    Palm Heel Press · 0° Flat
                  </text>
                </g>
              ) : (
                <g>
                  {/* Curled claw guide fingers positioned safely left of blade */}
                  <path
                    d="M84 82 C96 64, 132 62, 148 74 C156 80, 152 92, 142 94 C134 95, 128 89, 132 82"
                    fill="none"
                    className="cins-svg-claw"
                  />
                  {/* Knuckle contact dot */}
                  <circle cx="151" cy="79" r="3.5" className="cins-svg-knuckle" />
                  <text x="74" y="54" className="cins-svg-sub">
                    Claw knuckle
                  </text>
                  <line x1="126" y1="56" x2="148" y2="75" className="cins-svg-leader" />

                  {/* Board reference baseline */}
                  <line
                    x1={contactX}
                    y1={contactY}
                    x2={contactX + 52}
                    y2={contactY}
                    className="cins-svg-baseline"
                  />

                  {/* Right-angle square or brass arc */}
                  {angleInfo.mode === 'drop' ? (
                    <polyline
                      points={`${contactX + 14},${contactY} ${contactX + 14},${contactY - 14} ${contactX},${contactY - 14}`}
                      fill="none"
                      className="cins-svg-arc"
                    />
                  ) : (
                    <path
                      d={`M ${contactX + arcR} ${contactY} A ${arcR} ${arcR} 0 0 0 ${arcEndX} ${arcEndY}`}
                      fill="none"
                      className="cins-svg-arc"
                    />
                  )}

                  {/* Blade cross-section */}
                  <line
                    x1={contactX}
                    y1={contactY}
                    x2={spineX}
                    y2={spineY}
                    className="cins-svg-blade-line"
                  />
                  <circle cx={contactX} cy={contactY} r="3" className="cins-svg-edge-dot" />

                  {/* Angle readout label */}
                  <text
                    x={contactX + 42}
                    y={contactY - 14}
                    className="cins-svg-label"
                  >
                    {bladeAngleDeg}°
                  </text>
                </g>
              )}
            </svg>
          </div>

          <div className="cins-specs">
            <span className="cins-tag">{angleInfo.tag}</span>
            <p className="cins-tip">{angleInfo.tip}</p>
            <dl className="cins-dl">
              <div>
                <dt>Knife</dt>
                <dd>{knife}</dd>
              </div>
              <div>
                <dt>Motion</dt>
                <dd>{motion}</dd>
              </div>
              <div>
                <dt>Target</dt>
                <dd className="cins-mono">{targetMm}</dd>
              </div>
            </dl>
          </div>
        </div>
      ) : null}

      {openTab === 'heat' ? (
        <div
          id={`${panelId}-panel`}
          className="cins-panel cins-heat-panel"
          role="region"
          aria-label="Heat and texture comparison"
        >
          <article className="cins-col is-good">
            <div className="cins-col-head">
              <span className="cins-col-kicker">This Cut</span>
              <span
                className={`cins-heat-swatch is-${heatInfo.heatProfile}`}
                aria-label={heatInfo.heatLabel}
              >
                <i className="cins-swatch-dot" aria-hidden="true" />
                {heatInfo.heatLabel}
              </span>
            </div>
            <h4 className="cins-col-title">{heatInfo.thisCutHeadline}</h4>
            <p className="cins-col-body">{heatInfo.thisCutDetail}</p>
          </article>

          <article className="cins-col is-mistake">
            <div className="cins-col-head">
              <span className="cins-col-kicker">Common Mistake</span>
              <span className="cins-heat-swatch is-warn">Thermal drift</span>
            </div>
            <h4 className="cins-col-title">{heatInfo.mistakeHeadline}</h4>
            <p className="cins-col-body">{heatInfo.mistakeDetail}</p>
          </article>
        </div>
      ) : null}
    </div>
  );
};

export default CulinaryInsightsStrip;
