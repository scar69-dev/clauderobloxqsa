import React from "react";
import { Composition } from "remotion";
import "@fontsource/inter/900.css";
import { Main } from "./Main";
import { NvidiaV4 } from "./videos/NvidiaV4";
import { Briefcase } from "./videos/Briefcase";
import { GrandpaPfp } from "./videos/GrandpaPfp";
import { Alexander } from "./videos/Alexander";
// DURATION: set durationInFrames = ceil(voiceover_seconds * 30). Use --props or edit per video.
export const Root: React.FC = () => <>
  <Composition id="Main" component={Main} width={720} height={1280} fps={30} durationInFrames={60} />
  <Composition id="NvidiaV4" component={NvidiaV4} width={720} height={1280} fps={30} durationInFrames={661} />
  <Composition id="Briefcase" component={Briefcase} width={720} height={1280} fps={30} durationInFrames={1661} />
  <Composition id="Alexander" component={Alexander} width={720} height={1280} fps={30} durationInFrames={1805} />
  <Composition id="GrandpaPfp" component={GrandpaPfp} width={1080} height={1080} fps={30} durationInFrames={1} defaultProps={{ question: true }} />
  <Composition id="GrandpaPfpClean" component={GrandpaPfp} width={1080} height={1080} fps={30} durationInFrames={1} defaultProps={{ question: false }} />
</>;
