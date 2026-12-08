import usage from './docs.md?raw';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ChatBubble } from '@nearic/ui-box';
import { bool, choice, className, docs, onClick, stringProp } from '../../../../storybook/stories/props';

const meta = {
  title: 'BOX/ChatBubble',
  component: ChatBubble,
  parameters: docs(usage),
  args: {
    text: 'Запустить тесты?',
    direction: 'incoming',
    actionLabel: 'Ответить',
    actionIcon: 'next',
    actionTone: 'accent',
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    text: stringProp('Текст сообщения или вопроса.', true),
    direction: choice(['incoming', 'outgoing'] as const, 'Входящее (агент) или исходящее (пользователь).', 'incoming'),
    actionLabel: stringProp('Подпись действия или статуса под текстом.', false, ''),
    actionIcon: choice(['next', 'wave', 'check'] as const, 'Иконка рядом с подписью действия.'),
    actionTone: choice(['accent', 'sound', 'muted'] as const, 'Цветовая роль нижней подписи.', 'accent'),
    disabled: bool('Блокирует нажатие на интерактивный пузырь.', 'false'),
    onClick,
    className,
  },
} satisfies Meta<typeof ChatBubble>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Question: Story = { name: 'Вопрос агента' };
export const Incoming: Story = {
  name: 'Входящее сообщение',
  args: { text: 'Исправил ошибку в настройках.', actionLabel: '', actionIcon: undefined, onClick: undefined },
};
export const Outgoing: Story = {
  name: 'Исходящее сообщение',
  args: {
    text: 'Проверь сборку перед тестами.',
    direction: 'outgoing',
    actionLabel: '',
    actionIcon: undefined,
    onClick: undefined,
  },
};
export const Resolved: Story = {
  name: 'Ответ принят',
  args: {
    text: 'Запустить тесты?',
    actionLabel: 'Запустить',
    actionIcon: 'check',
    actionTone: 'muted',
    onClick: undefined,
  },
};
export const Playing: Story = {
  name: 'Идёт озвучка',
  args: { text: 'Сборка готова.', actionLabel: 'Остановить', actionIcon: 'wave', actionTone: 'sound' },
};
export const Disabled: Story = {
  name: 'Недоступен',
  args: { disabled: true },
};
