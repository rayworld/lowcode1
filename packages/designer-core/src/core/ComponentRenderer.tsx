import { type ReactNode } from 'react';
import {
  ContainerRenderer,
  RowRenderer,
  TextRenderer,
  TextInputRenderer,
  NumberInputRenderer,
  SelectRenderer,
  CheckboxRenderer,
  ButtonRenderer,
  TableRenderer,
  ImageRenderer,
} from '../renderers';

type Props = Record<string, unknown>;

const rendererMap: Record<string, (props: Props) => ReactNode> = {
  container: (p) => <ContainerRenderer {...(p as any)} />,
  row: (p) => <RowRenderer {...(p as any)} />,
  text: (p) => <TextRenderer {...(p as any)} />,
  'text-input': (p) => <TextInputRenderer {...(p as any)} />,
  'number-input': (p) => <NumberInputRenderer {...(p as any)} />,
  select: (p) => <SelectRenderer {...(p as any)} />,
  checkbox: (p) => <CheckboxRenderer {...(p as any)} />,
  button: (p) => <ButtonRenderer {...(p as any)} />,
  table: (p) => <TableRenderer {...(p as any)} />,
  image: (p) => <ImageRenderer {...(p as any)} />,
};

export function ComponentRenderer({ type, props }: { type: string; props: Props }): ReactNode {
  const renderer = rendererMap[type];
  if (!renderer) {
    return (
      <div className="flex items-center justify-center rounded border-2 border-dashed border-muted-foreground/30 px-4 py-6 text-sm text-muted-foreground">
        Unknown component: {type}
      </div>
    );
  }
  return renderer(props);
}
