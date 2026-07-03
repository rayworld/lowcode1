type ColumnDef = string | { key?: string; title?: string; name?: string; type?: string };

interface TableRendererProps {
  columns?: ColumnDef[];
  pageSize?: number;
}

function getColumnLabel(col: ColumnDef): string {
  if (typeof col === 'string') return col;
  return col.title || col.name || col.key || 'Column';
}

export function TableRenderer({ columns = ['Name', 'Value', 'Status'] }: TableRendererProps) {
  const labels = columns.map(getColumnLabel);
  return (
    <div className="w-full overflow-auto rounded-md border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            {labels.map((label, i) => (
              <th key={i} className="px-4 py-2 text-left font-medium text-muted-foreground">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b">
            <td className="px-4 py-2 text-muted-foreground" colSpan={labels.length}>
              <div className="flex items-center justify-center py-4">
                <span className="text-xs text-muted-foreground">No data (bound to entity)</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
