import { useCallback, useMemo, useState } from 'react';
import type { FormSchema } from '@lowcode/shared-types';
import { Button, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Checkbox } from '@lowcode/ui';
import type { FormRendererProps } from './types';
import { validateFormData } from './validators';

function FormFieldRenderer({
  fieldKey,
  schema,
  value,
  onChange,
  error,
  disabled,
}: {
  fieldKey: string;
  schema: FormSchema['properties'][string];
  value: unknown;
  onChange: (value: unknown) => void;
  error?: string;
  disabled?: boolean;
}) {
  switch (schema.type) {
    case 'string': {
      if (schema.enum) {
        return (
          <div className="space-y-1">
            <Label htmlFor={fieldKey}>{schema.title || fieldKey}</Label>
            <Select
              value={value as string}
              onValueChange={(v) => onChange(v)}
              disabled={disabled}
            >
              <SelectTrigger id={fieldKey}>
                <SelectValue placeholder={`Select ${schema.title}`} />
              </SelectTrigger>
              <SelectContent>
                {schema.enum.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
        );
      }
      return (
        <div className="space-y-1">
          <Label htmlFor={fieldKey}>{schema.title || fieldKey}</Label>
          <Input
            id={fieldKey}
            value={(value as string) ?? ''}
            onChange={(e) => onChange(e.target.value)}
            error={error}
            disabled={disabled}
            placeholder={schema.description}
          />
        </div>
      );
    }
    case 'number':
    case 'integer':
      return (
        <div className="space-y-1">
          <Label htmlFor={fieldKey}>{schema.title || fieldKey}</Label>
          <Input
            id={fieldKey}
            type="number"
            value={(value as string) ?? ''}
            onChange={(e) => onChange(Number(e.target.value))}
            error={error}
            disabled={disabled}
          />
        </div>
      );
    case 'boolean':
      return (
        <div className="flex items-center gap-2">
          <Switch
            id={fieldKey}
            checked={!!value}
            onCheckedChange={(v) => onChange(v)}
            disabled={disabled}
          />
          <Label htmlFor={fieldKey}>{schema.title || fieldKey}</Label>
        </div>
      );
    default:
      return (
        <div className="space-y-1">
          <Label>{schema.title || fieldKey}</Label>
          <Input value={JSON.stringify(value)} disabled className="bg-muted" />
        </div>
      );
  }
}

export function FormRenderer({
  schema,
  onSubmit,
  initialData,
  disabled = false,
}: FormRendererProps) {
  const [formData, setFormData] = useState<Record<string, unknown>>(initialData ?? {});
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const handleChange = useCallback((key: string) => (value: unknown) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const result = validateFormData(schema, formData);
      if (result.success && result.data) {
        onSubmit?.(result.data);
      } else if (result.errors) {
        setErrors(result.errors);
      }
    },
    [schema, formData, onSubmit],
  );

  const properties = useMemo(() => Object.entries(schema.properties), [schema.properties]);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {schema.title && <h3 className="text-lg font-semibold">{schema.title}</h3>}
      {properties.map(([key, fieldSchema]) => (
        <FormFieldRenderer
          key={key}
          fieldKey={key}
          schema={fieldSchema}
          value={formData[key]}
          onChange={handleChange(key)}
          error={errors[key]?.[0]}
          disabled={disabled}
        />
      ))}
      {onSubmit && !disabled && (
        <div className="pt-2">
          <Button type="submit">Submit</Button>
        </div>
      )}
    </form>
  );
}
