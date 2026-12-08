import usage from './docs.md?raw';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { WaitingPill } from '@nearic/ui-box';
import { bool, className, docs, onClick, stringProp } from '../../../../storybook/stories/props';

const meta = {
  title: 'BOX/WaitingPill',
  component: WaitingPill,
  parameters: docs(usage),
  args: {
    label: 'Ждёт ответа',
    working: true,
    workingLabel: 'В работе',
    disabled: false,
    onClick: fn(),
  },
  argTypes: {
    label: stringProp('Основная подпись действия.', false, 'Ждёт ответа'),
    working: bool('Показывать ли слева префикс параллельной работы с тремя точками.', 'false'),
    workingLabel: stringProp('Текст статуса параллельной работы слева.', false, 'В работе'),
    disabled: bool('Блокирует нажатие на капсулу.', 'false'),
    onClick,
    className,
  },
} satisfies Meta<typeof WaitingPill>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithWork: Story = { name: 'В работе + ждёт ответа' };
export const WaitingOnly: Story = { name: 'Только ждёт ответа', args: { working: false } };
export const Multiple: Story = { name: 'Несколько вопросов', args: { working: true, label: 'Ждёт ответа · 2' } };
export const Disabled: Story = { name: 'Недоступна', args: { disabled: true } };
