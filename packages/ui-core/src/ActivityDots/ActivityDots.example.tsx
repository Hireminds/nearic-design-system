import { ActivityDots } from '@nearic/ui-box';
import '@nearic/ui-box/styles.css';

export default function Example() {
  return (
    <div data-family="box" data-platform="box">
      <ActivityDots active label="Агент работает" />
    </div>
  );
}
