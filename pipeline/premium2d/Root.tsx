import React from 'react';
import {Composition} from 'remotion';
import {Sample} from './Sample';
import {Sample2} from './Sample2';
import {Ch01, CH01_DUR} from './Ch01';
export const Root: React.FC = () => <>
  <Composition id="Sample" component={Sample} durationInFrames={300} fps={60} width={1920} height={1080} />
  <Composition id="Sample2" component={Sample2} durationInFrames={150} fps={30} width={1920} height={1080} />
  <Composition id="Ch01" component={Ch01} durationInFrames={Math.ceil(CH01_DUR * 30)} fps={30} width={1920} height={1080} />
</>;
