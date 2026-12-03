// BRIEFCASE (20 July 1944) — root composition. 55.36 s = 1661 frames @30, 720x1280.
import React from "react";
import { AbsoluteFill, useCurrentFrame, Audio, staticFile } from "remotion";
import { Grade } from "../style/kit";
import { Captions } from "../Main";
import { Scene, FPS } from "./briefcase/common";
import { S1, S2, S3 } from "./briefcase/s123";
import { S4, S4Overlay, S5, S5Overlay, S6, S6Overlay } from "./briefcase/s456";
import { S7a, S7aOverlay, S7b, S8, S9a, S9b, S9bOverlay } from "./briefcase/s789";

export const CUTS = [0, 9.45, 11.80, 16.98, 24.28, 31.56, 36.48, 40.40, 46.00, 49.51, 53.06, 55.36];
const TINT = ["rgba(255,190,110,.06)", "rgba(255,60,50,.07)", "rgba(0,170,170,.06)", "rgba(255,226,120,.07)", "rgba(120,255,220,.05)", "rgba(255,170,90,.06)", "rgba(255,150,70,.08)", "rgba(255,120,60,.07)", "rgba(60,120,255,.08)", "rgba(255,190,110,.06)", "rgba(120,90,255,.06)"];

export const Briefcase: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const si = CUTS.findIndex((c, i) => t >= c && t < (CUTS[i + 1] ?? 1e9));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("mix.wav")} />
      <Scene first start={CUTS[0]} end={CUTS[1]} bg="#2a2018">{(c) => <S1 {...c} />}</Scene>
      <Scene start={CUTS[1]} end={CUTS[2]} bg="#1a0f0a" trans="zoom">{(c) => <S2 {...c} />}</Scene>
      <Scene start={CUTS[2]} end={CUTS[3]} bg="#17353a" trans="whip">{(c) => <S3 {...c} />}</Scene>
      <Scene start={CUTS[3]} end={CUTS[4]} bg="#8fd0f5" trans="whipL" overlay={S4Overlay}>{(c) => <S4 {...c} />}</Scene>
      <Scene start={CUTS[4]} end={CUTS[5]} bg="#bfe0d6" trans="flash" overlay={S5Overlay}>{(c) => <S5 {...c} />}</Scene>
      <Scene start={CUTS[5]} end={CUTS[6]} bg="#2b1a10" trans="cut" overlay={S6Overlay}>{(c) => <S6 {...c} />}</Scene>
      <Scene start={CUTS[6]} end={CUTS[7]} bg="#7ab8e8" trans="ghost" overlay={S7aOverlay}>{(c) => <S7a {...c} />}</Scene>
      <Scene start={CUTS[7]} end={CUTS[8]} bg="#9ccdf0" trans="whip">{(c) => <S7b {...c} />}</Scene>
      <Scene start={CUTS[8]} end={CUTS[9]} bg="#0c2a63" trans="flash">{(c) => <S8 {...c} />}</Scene>
      <Scene start={CUTS[9]} end={CUTS[10]} bg="#2a2018" trans="whipL">{(c) => <S9a {...c} />}</Scene>
      <Scene start={CUTS[10]} end={CUTS[11]} bg="#05031a" trans="zoom" overlay={S9bOverlay}>{(c) => <S9b {...c} />}</Scene>
      <Grade t={t} shaft={false} tint={TINT[Math.max(0, si)]} />
      <Captions />
    </AbsoluteFill>
  );
};
