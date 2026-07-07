"use client";

/**
 * GitHub-style contribution graph widget. Generates a deterministic pseudo-
 * random "activity" grid (53 weeks × 7 days) with a violet→fuchsia scale,
 * a header, and a summary line. Purely decorative but instantly reads as
 * "this is a developer who ships".
 */

import { useMemo } from "react";

// Simple seeded PRNG (mulberry32) for stable output across renders.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const WEEKS = 53;
const DAYS = 7;
// 5 levels: 0 (empty) → 4 (most active). Violet→fuchsia scale.
const LEVEL_COLOR = [
  "bg-white/[0.04]",
  "bg-violet-500/30",
  "bg-violet-500/55",
  "bg-fuchsia-500/70",
  "bg-fuchsia-400",
];

export function ContributionGraph() {
  const grid = useMemo(() => {
    const rand = mulberry32(20260707);
    const cells: number[][] = [];
    let total = 0;
    for (let w = 0; w < WEEKS; w++) {
      const col: number[] = [];
      for (let d = 0; d < DAYS; d++) {
        const r = rand();
        // weekends a bit quieter, some streaks
        const weekend = d === 0 || d === 6;
        let level: number;
        if (r < (weekend ? 0.55 : 0.32)) level = 0;
        else if (r < 0.62) level = 1;
        else if (r < 0.82) level = 2;
        else if (r < 0.94) level = 3;
        else level = 4;
        col.push(level);
        if (level > 0) total += level;
      }
      cells.push(col);
    }
    return { cells, total };
  }, []);

  const commits = grid.total * 3 + 240;

  return (
    <div className="rounded-2xl border border-white/8 bg-card/50 p-5 backdrop-blur-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
          <span className="text-fuchsia-300">⬢</span> Contribution activity
        </h3>
        <span className="font-mono text-xs text-muted-foreground">
          {commits.toLocaleString()} contributions in the last year
        </span>
      </div>

      {/* grid */}
      <div className="overflow-x-auto [scrollbar-width:thin]">
        <div
          className="grid min-w-[520px] gap-[3px]"
          style={{
            gridTemplateColumns: `repeat(${WEEKS}, 1fr)`,
            gridTemplateRows: `repeat(${DAYS}, 1fr)`,
            gridAutoFlow: "column",
          }}
        >
          {grid.cells.flat().map((level, i) => (
            <div
              key={i}
              className={`h-[11px] w-[11px] rounded-[2px] ${LEVEL_COLOR[level]}`}
              title={`Level ${level}`}
            />
          ))}
        </div>
      </div>

      {/* legend */}
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-muted-foreground">
        <span>Less</span>
        {LEVEL_COLOR.map((c, i) => (
          <span key={i} className={`h-[11px] w-[11px] rounded-[2px] ${c}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
