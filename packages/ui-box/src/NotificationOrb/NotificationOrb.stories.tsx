import usage from './docs.md?raw';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { NotificationOrb } from '@nearic/ui-box';
import { bool, className, docs, label, numeric, onClick, symbol } from '../../../../storybook/stories/props';

const meta = {
  title: 'BOX/NotificationOrb',
  component: NotificationOrb,
  parameters: docs(usage),
  args: {
    icon: 'question',
    count: 2,
    label: 'Вопросы, ждут ответа: 2',
    pulse: true,
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    icon: symbol,
    count: numeric('Число непрочитанных сообщений или открытых вопросов. Свыше 99 отображается как «99+».', { required: true }),
    label,
    pulse: bool('Спокойная пульсирующая волна кольца при активном уведомлении.', 'false'),
    disabled: bool('Блокирует нажатие и отключает пульс.', 'false'),
    onClick,
    className,
  },
} satisfies Meta<typeof NotificationOrb>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Questions: Story = { name: 'Вопросы' };
export const Messages: Story = {
  name: 'Сообщения',
  args: { icon: 'message', count: 3, label: 'Непрочитанные сообщения, 3', pulse: true },
};
export const Overflow: Story = {
  name: 'Более 99',
  args: { icon: 'message', count: 128, label: 'Непрочитанные сообщения, более 99', pulse: false },
};
export const NoCount: Story = {
  name: 'Без счётчика',
  args: { icon: 'question', count: 0, label: 'Открыть вопросы', pulse: false },
};
export const Disabled: Story = { name: 'Недоступен', args: { disabled: true } };
