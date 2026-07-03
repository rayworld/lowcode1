interface TextRendererProps {
  content?: string;
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption';
  align?: 'left' | 'center' | 'right';
  color?: string;
}

export function TextRenderer({ content = 'Text', variant = 'body', align = 'left', color }: TextRendererProps) {
  const styles: Record<string, string> = {
    h1: 'text-3xl font-bold',
    h2: 'text-2xl font-semibold',
    h3: 'text-xl font-medium',
    body: 'text-base',
    caption: 'text-sm text-muted-foreground',
  };

  const Tag = variant === 'h1' ? 'h1' : variant === 'h2' ? 'h2' : variant === 'h3' ? 'h3' : 'p';

  return (
    <Tag className={styles[variant]} style={{ textAlign: align, color }}>
      {content}
    </Tag>
  );
}
