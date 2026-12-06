import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { Select, type SelectOption } from '@nearic/ui-core';
import { callback, choice, docs, label } from '../../../../storybook/stories/props';
import { showFocus } from '../../../../storybook/stories/showFocus';
import usage from './docs.md?raw';

const options: readonly SelectOption[] = [
  { value: 'current', label: '1.2.0' },
  { value: 'previous', label: '1.1.0' },
  { value: 'unavailable', label: '1.0.0', disabled: true },
];

const meta = {
  title: 'BOX/Select',
  component: Select,
  parameters: docs(usage),
  args: { label: 'Версия', options, value: 'current' },
  argTypes: {
    label,
    options: { description: 'Варианты со строковыми value и label.', control: false },
    value: choice(options.map(option => option.value), 'Выбранное значение.'),
    onChange: callback('Читает выбранное значение из event.currentTarget.value.', 'ChangeEventHandler<HTMLSelectElement>'),
  },
  render: function Preview(args) {
    const [, updateArgs] = useArgs();
    if (args.value === undefined) return <Select key={args.defaultValue} {...args} />;
    return <Select {...args} onChange={event => {
      const value = event.currentTarget.value;
      args.onChange?.(event);
      updateArgs({ value });
    }} />;
  },
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: 'Выбор версии' };
export const LongLabel: Story = {
  name: 'Длинная подпись',
  args: { options: [{ value: 'current', label: '1.2.0-release-candidate-device-generation-extended-build-20261206' }, ...options.slice(1)] },
};
export const Disabled: Story = { name: 'Недоступен', args: { disabled: true } };
export const Focus: Story = { name: 'Фокус', decorators: [showFocus] };
