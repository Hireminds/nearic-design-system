import usage from './docs.md?raw';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { useArgs } from 'storybook/preview-api';
import { PageDots } from '@nearic/ui-box';
import { bool, callback, className, docs, numeric } from '../../../../storybook/stories/props';

const meta = {
  title: 'BOX/PageDots',
  component: PageDots,
  parameters: docs(usage),
  args: {
    count: 3,
    active: 1,
    accentIndex: 2,
    labels: ['Главный экран', 'Сессии', 'Вопросы'],
    disabled: false,
    onSelect: fn(),
  },
  render: function Preview(args) {
    const [, updateArgs] = useArgs();
    return (
      <PageDots
        {...args}
        onSelect={(index) => {
          updateArgs({ active: index });
          args.onSelect?.(index);
        }}
      />
    );
  },
  argTypes: {
    count: numeric('Общее количество экранов в пейджере.', { required: true }),
    active: numeric('Индекс активного экрана (с нуля).', { required: true }),
    accentIndex: numeric('Индекс точки с ожидающим событием (-1 отключает подсветку).', { initial: '-1' }),
    labels: {
      description: 'Доступные подписи кнопок для каждого экрана.',
      table: { type: { summary: 'readonly string[]' } },
      control: false as const,
    },
    disabled: bool('Блокирует переключение точек.', 'false'),
    onSelect: callback('Вызывается при выборе точки нажатием или с клавиатуры.', '(index: number) => void'),
    className,
  },
} satisfies Meta<typeof PageDots>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sessions: Story = { name: 'Сессии (есть вопросы)' };
export const Questions: Story = { name: 'Вопросы', args: { active: 2 } };
export const NoPending: Story = { name: 'Без вопросов', args: { active: 1, accentIndex: -1 } };
export const Disabled: Story = { name: 'Недоступен', args: { disabled: true } };
