interface NumberInputRendererProps {
  label?: string;
  placeholder?: string;
  min?: number;
  max?: number;
}

export function NumberInputRenderer({ label, placeholder = '0', min, max }: NumberInputRendererProps) {
  return (
    <div className="space-y-1">
      {label && <label className="text-sm font-medium">{label}</label>}
      <input
        type="number"
        placeholder={placeholder}
        min={min}
        max={max}
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        readOnly
      />
    </div>
  );
}
