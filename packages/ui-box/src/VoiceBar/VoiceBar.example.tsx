import { useState } from 'react';
import { VoiceBar } from '@nearic/ui-box';
import '@nearic/ui-box/styles.css';

export default function Example() {
  const [playing, setPlaying] = useState(true);
  return (
    <div data-family="box" data-platform="box">
      <VoiceBar playing={playing} onOpen={() => {}} onStop={() => setPlaying(false)} />
    </div>
  );
}
