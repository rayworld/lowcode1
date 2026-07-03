import type { FormSchema } from '@lowcode/shared-types';

export interface FormRendererProps {
  schema: FormSchema;
  uiSchema?: Record<string, unknown>;
  onSubmit?: (data: Record<string, unknown>) => void;
  initialData?: Record<string, unknown>;
  disabled?: boolean;
}

export interface FormFieldProps {
  fieldKey: string;
  schema: FormSchema['properties'][string];
  value: unknown;
  onChange: (value: unknown) => void;
  error?: string;
  disabled?: boolean;
}
