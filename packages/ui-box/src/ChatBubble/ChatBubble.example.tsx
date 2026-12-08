import { ChatBubble } from '@nearic/ui-box';
import '@nearic/ui-box/styles.css';

export default function Example() {
  return (
    <div data-family="box" data-platform="box">
      <ChatBubble
        text="Запустить тесты?"
        actionLabel="Ответить"
        actionIcon="next"
        actionTone="accent"
        onClick={() => {}}
      />
    </div>
  );
}
