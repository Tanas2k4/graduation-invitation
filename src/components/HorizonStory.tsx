import { CSSProperties, forwardRef, useRef } from 'react';

export interface HorizonStoryHandles {
  root: HTMLDivElement | null;
  panTrack: HTMLDivElement | null;
  farHill: SVGPathElement | null;
  midHill: SVGPathElement | null;
  groundFill: SVGPathElement | null;
}

interface HorizonTree {
  src: string;
  leftPct: number;
  heightPct: number;
  bottomPct: number;
}

interface HorizonStage {
  src: string;
  aspect: number; // width / height
  leftPct: number;
  heightPct: number;
  bottomPct: number;
}

// Natural watercolor trees arranged strictly in Hạ -> Thu -> Đông -> Xuân order
const SEASON_TREES: HorizonTree[] = [
  { src: './horizon/tree-summer.png', leftPct: 11.5, heightPct: 78, bottomPct: 2 },
  { src: './horizon/tree-autumn.png', leftPct: 35.5, heightPct: 82, bottomPct: 2 },
  { src: './horizon/tree-winter.png', leftPct: 60.2, heightPct: 80, bottomPct: 2 },
  { src: './horizon/tree-spring.png', leftPct: 85.2, heightPct: 78, bottomPct: 2 },
];

// 8 cohesive growing-up silhouettes from baby -> student -> coder on laptop -> university -> graduate
const LIFE_STAGES: HorizonStage[] = [
  { src: './horizon/stage-0.png', aspect: 77 / 46, leftPct: 3.8, heightPct: 13.5, bottomPct: 5.5 },
  { src: './horizon/stage-1.png', aspect: 70 / 64, leftPct: 19.5, heightPct: 19, bottomPct: 5.5 },
  { src: './horizon/stage-2.png', aspect: 62 / 132, leftPct: 26.8, heightPct: 34, bottomPct: 5.5 },
  { src: './horizon/stage-3.png', aspect: 73 / 155, leftPct: 44.0, heightPct: 40, bottomPct: 5.5 },
  { src: './horizon/stage-4.png', aspect: 75 / 169, leftPct: 51.8, heightPct: 44, bottomPct: 5.5 },
  { src: './horizon/stage-laptop.png', aspect: 446 / 450, leftPct: 68.5, heightPct: 46, bottomPct: 0 },
  { src: './horizon/stage-5.png', aspect: 97 / 181, leftPct: 77.2, heightPct: 48, bottomPct: 5.5 },
  { src: './horizon/stage-6.png', aspect: 110 / 207, leftPct: 93.5, heightPct: 56, bottomPct: 5.5 },
];

/**
 * Dreamy bottom-horizon parallax panorama pairing colorful watercolor seasonal trees
 * (Hạ -> Thu -> Đông -> Xuân) with softly tinted coming-of-age silhouettes
 * (baby -> schoolboy -> student -> graduate raising diploma).
 * Driven at 60fps directly through DOM refs from App.tsx's scroll RAF loop.
 */
export const HorizonStory = forwardRef<HorizonStoryHandles>((_, ref) => {
  const handlesRef = useRef<HorizonStoryHandles>({
    root: null,
    panTrack: null,
    farHill: null,
    midHill: null,
    groundFill: null,
  });

  const bindRef =
    <K extends keyof HorizonStoryHandles>(key: K) =>
    (el: HorizonStoryHandles[K]) => {
      handlesRef.current[key] = el;
      if (typeof ref === 'function') {
        ref(handlesRef.current);
      } else if (ref) {
        ref.current = handlesRef.current;
      }
    };

  return (
    <div
      ref={bindRef('root')}
      className="horizon-story"
      aria-hidden="true"
      style={{ '--horizon-tint': 'rgb(68, 114, 162)' } as CSSProperties}
    >
      {/* Distant rolling hills (slowest parallax) */}
      <svg
        className="horizon-bg-hills"
        viewBox="0 0 1440 280"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          ref={bindRef('farHill')}
          d="M-140 280 L-140 226 Q220 184 540 218 Q880 250 1200 198 Q1420 170 1580 212 L1580 280 Z"
          fill="#4A749E"
          fillOpacity="0.055"
        />
        <path
          ref={bindRef('midHill')}
          d="M-140 280 L-140 242 Q280 212 620 244 Q980 272 1280 226 Q1460 208 1580 238 L1580 280 Z"
          fill="#3E648B"
          fillOpacity="0.075"
        />
      </svg>

      {/* Scrolling panorama track: ground curve + colorful watercolor trees + tinted silhouettes */}
      <div ref={bindRef('panTrack')} className="horizon-pan-track">
        <svg
          className="horizon-track-ground"
          viewBox="0 0 2800 80"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            ref={bindRef('groundFill')}
            d="M0 80 L0 54 Q320 42 700 54 Q1120 66 1540 48 Q1960 36 2380 54 Q2620 62 2800 50 L2800 80 Z"
            fill="#4472A2"
            fillOpacity="0.09"
          />
        </svg>

        {SEASON_TREES.map((tree) => (
          <img
            key={tree.src}
            src={tree.src}
            alt=""
            decoding="async"
            draggable={false}
            className="horizon-tree"
            style={{
              left: `${tree.leftPct}%`,
              height: `${tree.heightPct}%`,
              bottom: `${tree.bottomPct}%`,
            }}
          />
        ))}

        {LIFE_STAGES.map((stage) => {
          const resolvedUrl =
            typeof document !== 'undefined'
              ? new URL(stage.src, document.baseURI).href
              : stage.src;
          const maskValue = `url("${resolvedUrl}")`;
          return (
            <div
              key={stage.src}
              className="horizon-stage"
              style={
                {
                  left: `${stage.leftPct}%`,
                  height: `${stage.heightPct}%`,
                  bottom: `${stage.bottomPct}%`,
                  aspectRatio: String(stage.aspect),
                  WebkitMaskImage: maskValue,
                  maskImage: maskValue,
                } as CSSProperties
              }
            />
          );
        })}
      </div>
    </div>
  );
});

HorizonStory.displayName = 'HorizonStory';
