import { type ReactNode } from 'react';

interface RowRendererProps {
  columns?: number;
  gap?: string;
  children?: ReactNode;
}

export function RowRenderer({ columns = 2, gap = '16px', children }: RowRendererProps) {
  return (
    <div className="flex w-full" style={{ gap, flexWrap: 'wrap' }}>
      {children || Array.from({ length: columns }).map((_, i) => (
        <div
          key={i}
          className="flex-1 min-h-[40px] rounded border border-dashed border-muted-foreground/30 p-2"
          style={{ minWidth: `calc(${100 / columns}% - ${gap})` }}
        >
          <span className="text-[10px] text-muted-foreground">Column {i + 1}</span>
        </div>
      ))}
    </div>
  );
}
