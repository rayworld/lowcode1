import { type ReactNode } from 'react';
import { cn } from '@lowcode/ui';

interface ContainerRendererProps {
  className?: string;
  padding?: string;
  background?: string;
  children?: ReactNode;
}

export function ContainerRenderer({ className, padding = '16px', background = 'transparent', children }: ContainerRendererProps) {
  return (
    <div className={cn('min-h-[60px] w-full', className)} style={{ padding, background }}>
      {children}
    </div>
  );
}
