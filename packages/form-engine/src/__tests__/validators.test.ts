import { describe, it, expect } from 'vitest';
import { validateFormData, formSchemaToZod } from '../validators';
import type { FormSchema } from '@lowcode/shared-types';

describe('formSchemaToZod', () => {
  it('should convert a simple string field', () => {
    const schema: FormSchema = {
      type: 'object',
      properties: {
        name: { type: 'string', title: 'Name' },
      },
    };
    const zodSchema = formSchemaToZod(schema);
    const result = zodSchema.safeParse({ name: 'John' });
    expect(result.success).toBe(true);
  });

  it('should enforce required fields', () => {
    const schema: FormSchema = {
      type: 'object',
      properties: {
        email: { type: 'string', title: 'Email' },
      },
      required: ['email'],
    };
    // String without required will pass even if missing (zod string is optional by default in object shape)
    // This is fixed by the validation function
    const result = validateFormData(schema, {});
    expect(result.success).toBe(false);
    expect(result.errors).toBeDefined();
  });

  it('should validate number min/max constraints', () => {
    const schema: FormSchema = {
      type: 'object',
      properties: {
        age: { type: 'number', title: 'Age', minimum: 0, maximum: 150 },
      },
    };

    const valid = validateFormData(schema, { age: 25 });
    expect(valid.success).toBe(true);

    const invalid = validateFormData(schema, { age: -1 });
    expect(invalid.success).toBe(false);
  });
});

describe('validateFormData', () => {
  it('should return success for valid data', () => {
    const schema: FormSchema = {
      type: 'object',
      properties: {
        name: { type: 'string', title: 'Name' },
      },
    };
    const result = validateFormData(schema, { name: 'Alice' });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ name: 'Alice' });
  });

  it('should return errors for invalid data', () => {
    const schema: FormSchema = {
      type: 'object',
      properties: {
        age: { type: 'number', title: 'Age', minimum: 18 },
      },
    };
    const result = validateFormData(schema, { age: 15 });
    expect(result.success).toBe(false);
    expect(result.errors).toBeDefined();
  });

  it('should support string enums', () => {
    const schema: FormSchema = {
      type: 'object',
      properties: {
        status: { type: 'string', title: 'Status', enum: ['active', 'inactive'] },
      },
    };
    const valid = validateFormData(schema, { status: 'active' });
    expect(valid.success).toBe(true);

    const invalid = validateFormData(schema, { status: 'deleted' });
    expect(invalid.success).toBe(false);
  });

  it('should handle empty properties', () => {
    const schema: FormSchema = {
      type: 'object',
      properties: {},
    };
    const result = validateFormData(schema, {});
    expect(result.success).toBe(true);
  });
});
