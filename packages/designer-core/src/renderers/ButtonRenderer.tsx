interface ButtonRendererProps {
  label?: string;
  variant?: 'default' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'default' | 'lg';
}

const buttonStyles: Record<string, Record<string, string>> = {
  default: { base: 'bg-primary text-primary-foreground shadow hover:bg-primary/90', sm: 'h-8 px-3 text-xs', default: 'h-9 px-4 py-2 text-sm', lg: 'h-10 px-8 text-base' },
  outline: { base: 'border border-input bg-background shadow-sm hover:bg-accent', sm: 'h-8 px-3 text-xs', default: 'h-9 px-4 py-2 text-sm', lg: 'h-10 px-8 text-base' },
  ghost: { base: 'hover:bg-accent', sm: 'h-8 px-3 text-xs', default: 'h-9 px-4 py-2 text-sm', lg: 'h-10 px-8 text-base' },
  destructive: { base: 'bg-destructive text-destructive-foreground shadow-sm', sm: 'h-8 px-3 text-xs', default: 'h-9 px-4 py-2 text-sm', lg: 'h-10 px-8 text-base' },
};

export function ButtonRenderer({ label = 'Button', variant = 'default', size = 'default' }: ButtonRendererProps) {
  const style = buttonStyles[variant] || buttonStyles.default;
  return (
    <button className={`inline-flex items-center justify-center rounded-md font-medium transition-colors ${style.base} ${style[size]}`} disabled>
      {label}
    </button>
  );
}
