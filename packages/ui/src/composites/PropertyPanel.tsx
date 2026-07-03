import { type ReactNode } from 'react';
import { cn } from '../utils/cn';
import { Separator } from '../primitives/Separator';

interface PropertySectionProps {
  title: string;
  children: ReactNode;
  className?: string;
}

function PropertySection({ title, children, className }: PropertySectionProps) {
  return (
    <div className={cn('space-y-3', className)}>
      <h4 className="text-sm font-medium text-muted-foreground">{title}</h4>
      <Separator />
      <div className="space-y-2">{children}</div>
    </div>
  );
}

interface PropertyRowProps {
  label: string;
  children: ReactNode;
  className?: string;
}

function PropertyRow({ label, children, className }: PropertyRowProps) {
  return (
    <div className={cn('flex items-center justify-between gap-2', className)}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex-1">{children}</div>
    </div>
  );
}

interface PropertyPanelProps {
  title: string;
  children: ReactNode;
  className?: string;
  empty?: boolean;
  emptyMessage?: string;
}

function PropertyPanel({
  title,
  children,
  className,
  empty = false,
  emptyMessage = 'Select a component to edit its properties',
}: PropertyPanelProps) {
  return (
    <div className={cn('flex h-full flex-col overflow-y-auto border-l bg-background p-4', className)}>
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      {empty ? (
        <div className="flex flex-1 items-center justify-center">
          <p className="text-center text-sm text-muted-foreground">{emptyMessage}</p>
        </div>
      ) : (
        <div className="space-y-4">{children}</div>
      )}
    </div>
  );
}

export { PropertyPanel, PropertySection, PropertyRow };
