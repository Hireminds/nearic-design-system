import usage from './docs.md?raw';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from '@nearic/ui-box';
import { badgeTone, bool, className, docs, numeric, stringProp } from '../../../../storybook/stories/props';

const meta = {
  title: 'BOX/Badge',
  component: Badge,
  parameters: docs(usage),
  args: {
    count: 2,
    max: 99,
    tone: 'accent',
    outlined: false,
    showZero: false,
    label: 'Непрочитанных: 2',
  },
  argTypes: {
    count: numeric('Числовое значение счётчика. При значении ≤ 0 элемент скрывается, если не включён showZero.', { required: true }),
    max: numeric('Верхний предел до сокращения в формат «99+».', { initial: '99' }),
    tone: badgeTone,
    outlined: bool('Добавляет контрастный контур цветом фона для наложения поверх кнопок.', 'false'),
    showZero: bool('Показывает «0» вместо скрытия при count ≤ 0.', 'false'),
    label: stringProp('Доступное имя при самостоятельном использовании.'),
    className,
  },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const SingleDigit: Story = { name: 'Одна цифра' };
export const TwoDigits: Story = {
  name: 'Двузначное число',
  args: { count: 12, label: 'Непрочитанных: 12' },
};
export const Overflow: Story = {
  name: 'Более 99',
  args: { count: 128, label: 'Непрочитанных: более 99' },
};
export const Neutral: Story = {
  name: 'Нейтральный',
  args: { count: 4, tone: 'neutral', label: 'Всего элементов: 4' },
};
export const ErrorTone: Story = {
  name: 'Ошибка',
  args: { count: 1, tone: 'error', label: 'Ошибок: 1' },
};
export const Outlined: Story = {
  name: 'С контуром',
  args: { count: 3, outlined: true, label: 'Уведомлений: 3' },
};
export const Zero: Story = {
  name: 'Ноль',
  args: { count: 0, showZero: true, tone: 'neutral', label: 'Нет новых' },
};
