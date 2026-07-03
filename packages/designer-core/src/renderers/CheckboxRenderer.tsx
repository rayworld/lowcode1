interface CheckboxRendererProps {
  label?: string;
  checked?: boolean;
}

export function CheckboxRenderer({ label = 'Checkbox', checked = false }: CheckboxRendererProps) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} className="h-4 w-4 rounded border-primary" readOnly />
      {label}
    </label>
  );
}
