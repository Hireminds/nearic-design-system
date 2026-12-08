import { Badge } from '@nearic/ui-box';
import '@nearic/ui-box/styles.css';

export default function Example() {
  return (
    <div data-family="box" data-platform="box">
      <Badge count={3} outlined label="Непрочитанные сообщения: 3" />
    </div>
  );
}
