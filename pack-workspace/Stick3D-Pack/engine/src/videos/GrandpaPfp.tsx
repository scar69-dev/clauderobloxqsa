// "Grandpa's What Ifs" TikTok profile picture — 1080x1080 still (1 frame). All drawing lives in videos/grandpa/pfp.ts (pure canvas code).
// Render: node scripts/stills.mjs "$PWD" GrandpaPfp <outDir> 1 0     (variant without the "?": GrandpaPfpClean)
import React, { useMemo } from "react";
import { AbsoluteFill, Img } from "remotion";
import { drawGrandpaPfp, PfpOpts } from "./grandpa/pfp";

export const GrandpaPfp: React.FC<PfpOpts> = (opts) => {
  const url = useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 1080;
    drawGrandpaPfp(c.getContext("2d")!, 1080, opts);
    return c.toDataURL("image/png");
  }, [opts.question, opts.mood, opts.rays, opts.arms, opts.armK]);
  return <AbsoluteFill style={{ background: "#0f0b40" }}><Img src={url} style={{ width: 1080, height: 1080 }} /></AbsoluteFill>;
};
