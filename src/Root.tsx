import React from 'react';
import { Composition } from 'remotion';
import { E04Fahren, E04_DURATION } from './episodes/E04Fahren';
import { E05Ziehen, E05_DURATION } from './episodes/E05Ziehen';
import { E06Stehen, E06_DURATION } from './episodes/E06Stehen';
import { E07Geben, E07_DURATION } from './episodes/E07Geben';
import { E08Stellen, E08_DURATION } from './episodes/E08Stellen';
import { E09Setzen, E09_DURATION } from './episodes/E09Setzen';
import { E10Nehmen, E10_DURATION } from './episodes/E10Nehmen';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="E04Fahren"
        component={E04Fahren}
        durationInFrames={E04_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="E05Ziehen"
        component={E05Ziehen}
        durationInFrames={E05_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="E06Stehen"
        component={E06Stehen}
        durationInFrames={E06_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="E07Geben"
        component={E07Geben}
        durationInFrames={E07_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="E08Stellen"
        component={E08Stellen}
        durationInFrames={E08_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="E09Setzen"
        component={E09Setzen}
        durationInFrames={E09_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="E10Nehmen"
        component={E10Nehmen}
        durationInFrames={E10_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
