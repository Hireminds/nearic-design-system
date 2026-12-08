import usage from './docs.md?raw';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { VoiceBar } from '@nearic/ui-box';
import { bool, callback, className, docs, stringProp } from '../../../../storybook/stories/props';

const meta = {
  title: 'BOX/VoiceBar',
  component: VoiceBar,
  parameters: docs(usage),
  args: {
    openLabel: 'Открыть переписку',
    stopLabel: 'Остановить озвучку',
    playing: true,
    disabled: false,
    onOpen: fn(),
    onStop: fn(),
  },
  argTypes: {
    openLabel: stringProp('Доступное имя области волны для перехода в переписку.', false, 'Открыть переписку'),
    label: { table: { disable: true }, control: false as const },
    stopLabel: stringProp('Доступное имя круглой кнопки остановки.', false, 'Остановить озвучку'),
    playing: bool('Запускает живое колебание 9 полос волны.', 'true'),
    levels: {
      description: 'Необязательный массив из 9 уровней (0..100) для отображения реального аудиопотока.',
      table: { type: { summary: 'readonly number[]' } },
      control: false as const,
    },
    disabled: bool('Отключает обе кнопки панели и останавливает волну.', 'false'),
    onOpen: callback('Срабатывает при нажатии на волну.', '() => void'),
    onStop: callback('Срабатывает при нажатии на кнопку остановки.', '() => void'),
    className,
  },
} satisfies Meta<typeof VoiceBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Speaking: Story = { name: 'Агент говорит' };
export const Paused: Story = { name: 'Статично', args: { playing: false } };
export const Disabled: Story = { name: 'Недоступен', args: { disabled: true } };
