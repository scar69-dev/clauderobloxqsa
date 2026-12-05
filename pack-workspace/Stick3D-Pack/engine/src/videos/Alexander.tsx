// ALEXANDER LIVES (Babylon, June 323 BC) — root composition. 60.16 s = 1805 frames @30, 720x1280.
import React from "react";
import { AbsoluteFill, useCurrentFrame, Audio, staticFile } from "remotion";
import { Grade } from "../style/kit";
import { Captions } from "../Main";
import { Scene, FPS, CUTS } from "./alexander/common";
import { S1, S2, S3, S4 } from "./alexander/s1234";
import { S5, S6, S7, S8 } from "./alexander/s5678";
import { S9, S10, S11, S12, S13 } from "./alexander/s9to13";

const TINT = ["rgba(255,200,110,.05)", "rgba(255,90,50,.07)", "rgba(0,170,170,.05)", "rgba(255,190,110,.06)", "rgba(0,0,0,0)", "rgba(150,60,200,.06)", "rgba(40,60,200,.08)", "rgba(60,90,255,.07)", "rgba(255,200,80,.06)", "rgba(0,0,0,0)", "rgba(0,0,0,0)", "rgba(160,60,255,.05)", "rgba(255,130,60,.08)"];

export const Alexander: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const si = CUTS.findIndex((c, i) => t >= c && t < (CUTS[i + 1] ?? 1e9));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("mix.wav")} />
      <Scene first start={CUTS[0]} end={CUTS[1]} bg="#fff0c4">{(c) => <S1 {...c} />}</Scene>
      <Scene start={CUTS[1]} end={CUTS[2]} bg="#2a1810" trans="zoom">{(c) => <S2 {...c} />}</Scene>
      <Scene start={CUTS[2]} end={CUTS[3]} bg="#1a1410" trans="whip">{(c) => <S3 {...c} />}</Scene>
      <Scene start={CUTS[3]} end={CUTS[4]} bg="#2a1810" trans="ghost">{(c) => <S4 {...c} />}</Scene>
      <Scene start={CUTS[4]} end={CUTS[5]} bg="#1a1008" trans="flash" past>{(c) => <S5 {...c} />}</Scene>
      <Scene start={CUTS[5]} end={CUTS[6]} bg="#3a2050" trans="whipL">{(c) => <S6 {...c} />}</Scene>
      <Scene start={CUTS[6]} end={CUTS[7]} bg="#0a0c24" trans="ghost">{(c) => <S7 {...c} />}</Scene>
      <Scene start={CUTS[7]} end={CUTS[8]} bg="#080a20" trans="cut">{(c) => <S8 {...c} />}</Scene>
      <Scene start={CUTS[8]} end={CUTS[9]} bg="#8fd0f5" trans="zoom">{(c) => <S9 {...c} />}</Scene>
      <Scene start={CUTS[9]} end={CUTS[10]} bg="#8fd0f5" trans="flash" past>{(c) => <S10 {...c} />}</Scene>
      <Scene start={CUTS[10]} end={CUTS[11]} bg="#20140a" trans="ghost" past>{(c) => <S11 {...c} />}</Scene>
      <Scene start={CUTS[11]} end={CUTS[12]} bg="#2a1810" trans="whip">{(c) => <S12 {...c} />}</Scene>
      <Scene start={CUTS[12]} end={CUTS[13]} bg="#ff9a60" trans="zoom">{(c) => <S13 {...c} />}</Scene>
      <Grade t={t} shaft={false} tint={TINT[Math.max(0, si)]} />
      <Captions />
    </AbsoluteFill>
  );
};
