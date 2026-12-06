import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { Checkbox } from '@nearic/ui-core';
import { bool, changeInput, docs, label } from '../../../../storybook/stories/props';
import { showFocus } from '../../../../storybook/stories/showFocus';
import usage from './docs.md?raw';

const meta = {
  title: 'BOX/Checkbox',
  component: Checkbox,
  parameters: docs(usage),
  args: { label: 'Выбрать группу', checked: false },
  argTypes: {
    label,
    checked: bool('Выбран ли элемент.', 'false', true),
    indeterminate: bool('Выбрана часть группы.', 'false'),
    hideLabel: bool('Скрывает видимую подпись и сохраняет доступное имя.', 'false'),
    onChange: changeInput,
  },
  render: function Preview(args) {
    const [, updateArgs] = useArgs();
    return <Checkbox {...args} onChange={event => {
      const checked = event.currentTarget.checked;
      args.onChange?.(event);
      updateArgs({ checked, indeterminate: false });
    }} />;
  },
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = { name: 'Не выбрано' };
export const Checked: Story = { name: 'Выбрано', args: { checked: true } };
export const Mixed: Story = { name: 'Частичный выбор', args: { indeterminate: true } };
export const Disabled: Story = { name: 'Недоступен', args: { disabled: true, indeterminate: true } };
export const HiddenLabel: Story = { name: 'Скрытая подпись', args: { hideLabel: true } };
export const Focus: Story = { name: 'Фокус', decorators: [showFocus] };
