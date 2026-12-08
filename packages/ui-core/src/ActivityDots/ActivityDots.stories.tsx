import usage from './docs.md?raw';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ActivityDots } from '@nearic/ui-box';
import { activityDotsTone, bool, className, docs, stringProp } from '../../../../storybook/stories/props';

const meta = {
  title: 'BOX/ActivityDots',
  component: ActivityDots,
  parameters: docs(usage),
  args: {
    active: true,
    tone: 'accent',
    label: 'Агент работает',
  },
  argTypes: {
    active: bool('Запускает плавную волну точек; при false точки статичны.', 'true'),
    tone: activityDotsTone,
    label: stringProp('Доступное имя с role="status" для самостоятельного использования.'),
    className,
  },
} satisfies Meta<typeof ActivityDots>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = { name: 'Активный' };
export const Static: Story = { name: 'Статичный', args: { active: false, label: 'Пауза' } };
export const Neutral: Story = { name: 'Нейтральный', args: { tone: 'neutral', label: 'Фоновая синхронизация' } };
