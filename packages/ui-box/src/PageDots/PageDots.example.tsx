import { useState } from 'react';
import { PageDots } from '@nearic/ui-box';
import '@nearic/ui-box/styles.css';

export default function Example() {
  const [active, setActive] = useState(1);
  return (
    <div data-family="box" data-platform="box">
      <PageDots
        count={3}
        active={active}
        accentIndex={2}
        labels={['Главный экран', 'Сессии', 'Вопросы']}
        onSelect={setActive}
      />
    </div>
  );
}
