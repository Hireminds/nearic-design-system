import { NotificationOrb } from '@nearic/ui-box';
import '@nearic/ui-box/styles.css';

export default function Example() {
  return (
    <div data-family="box" data-platform="box">
      <NotificationOrb icon="question" count={2} pulse label="Вопросы, ждут ответа: 2" />
    </div>
  );
}
