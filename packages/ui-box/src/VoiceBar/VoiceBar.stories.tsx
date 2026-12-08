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
    label: 'Агент говорит. Открыть переписку',
    stopLabel: 'Остановить озвучку',
    playing: true,
    disabled: false,
    onOpen: fn(),
    onStop: fn(),
  },
  argTypes: {
    label: stringProp('Доступное имя области волны для перехода в переписку.', false, 'Агент говорит. Открыть переписку'),
    stopLabel: stringProp('Доступное имя круглой кнопки остановки.', false, 'Остановить озвучку'),
    playing: bool('Отражает активное воспроизведение.', 'true'),
    disabled: bool('Отключает обе кнопки панели.', 'false'),
    onOpen: callback('Срабатывает при нажатии на волну.', '() => void', true),
    onStop: callback('Срабатывает при нажатии на кнопку остановки.', '() => void', true),
    className,
  },
} satisfies Meta<typeof VoiceBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Speaking: Story = { name: 'Агент говорит' };
export const Paused: Story = { name: 'Статично', args: { playing: false } };
export const Disabled: Story = { name: 'Недоступен', args: { disabled: true } };
