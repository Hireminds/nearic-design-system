import { WaitingPill } from '@nearic/ui-box';
import '@nearic/ui-box/styles.css';

export default function Example() {
  return (
    <div data-family="box" data-platform="box">
      <WaitingPill working label="Ждёт ответа" workingLabel="В работе" />
    </div>
  );
}
