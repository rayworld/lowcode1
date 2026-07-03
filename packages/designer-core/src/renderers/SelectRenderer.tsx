interface SelectRendererProps {
  label?: string;
  options?: string[];
  placeholder?: string;
}

export function SelectRenderer({ label, options = ['Option 1', 'Option 2'], placeholder = 'Select...' }: SelectRendererProps) {
  return (
    <div className="space-y-1">
      {label && <label className="text-sm font-medium">{label}</label>}
      <div className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm text-muted-foreground">
        {placeholder}
        <svg className="h-4 w-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
      </div>
    </div>
  );
}
