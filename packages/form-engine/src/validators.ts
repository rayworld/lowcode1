import { z } from 'zod';
import type { FormSchema } from '@lowcode/shared-types';

/**
 * Convert a JSON Schema form definition to a Zod schema for validation.
 */
export function formSchemaToZod(schema: FormSchema): z.ZodObject<Record<string, z.ZodType>> {
  const shape: Record<string, z.ZodType> = {};

  for (const [key, field] of Object.entries(schema.properties)) {
    let validator: z.ZodType;

    switch (field.type) {
      case 'string': {
        let str = z.string();
        if (field.minLength !== undefined) str = str.min(field.minLength);
        if (field.maxLength !== undefined) str = str.max(field.maxLength);
        if (field.pattern) str = str.regex(new RegExp(field.pattern));
        if (field.enum) str = z.enum(field.enum as [string, ...string[]]) as unknown as z.ZodString;
        validator = str;
        break;
      }
      case 'number':
      case 'integer': {
        let num = field.type === 'integer' ? z.number().int() : z.number();
        if (field.minimum !== undefined) num = num.min(field.minimum);
        if (field.maximum !== undefined) num = num.max(field.maximum);
        validator = num;
        break;
      }
      case 'boolean':
        validator = z.boolean();
        break;
      case 'array':
        validator = z.array(z.any());
        break;
      default:
        validator = z.any();
    }

    if (field.default !== undefined) {
      // Make optional if default exists (and not required)
      if (!schema.required?.includes(key)) {
        validator = validator.optional().default(field.default);
      }
    }

    shape[key] = validator;
  }

  // Create schema for required fields
  let zodSchema = z.object(shape);

  if (schema.required && schema.required.length > 0) {
    // The required list is handled at parse time by the object schema
    // We just need to mark the fields
  }

  return zodSchema;
}

export function validateFormData(
  schema: FormSchema,
  data: Record<string, unknown>,
): { success: boolean; data?: Record<string, unknown>; errors?: Record<string, string[]> } {
  try {
    const zodSchema = formSchemaToZod(schema);
    const parsed = zodSchema.parse(data);
    return { success: true, data: parsed };
  } catch (err) {
    if (err instanceof z.ZodError) {
      const errors: Record<string, string[]> = {};
      err.errors.forEach((e) => {
        const path = e.path.join('.');
        if (!errors[path]) errors[path] = [];
        errors[path].push(e.message);
      });
      return { success: false, errors };
    }
    return { success: false, errors: { _form: ['Validation failed'] } };
  }
}
