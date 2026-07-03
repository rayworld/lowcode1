import { useState, useCallback } from 'react';
import { useParams } from 'react-router';
import { Button, Input, Tabs, TabsContent, TabsList, TabsTrigger } from '@lowcode/ui';
import { FormRenderer } from '@lowcode/form-engine';
import { Plus, Eye, Code } from 'lucide-react';
import type { FormSchema } from '@lowcode/shared-types';

export function FormBuilderPage() {
  const { appId } = useParams<{ appId: string }>();
  const [forms, setForms] = useState<{ id: string; name: string; schema: FormSchema }[]>([]);
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const selectedForm = forms.find((f) => f.id === selectedFormId);

  const createNewForm = useCallback(() => {
    const newForm = {
      id: `form-${Date.now()}`,
      name: `表单 ${forms.length + 1}`,
      schema: {
        title: 'New Form',
        type: 'object' as const,
        properties: {},
        required: [],
      },
    };
    setForms((prev) => [...prev, newForm]);
    setSelectedFormId(newForm.id);
  }, [forms.length]);

  const addField = useCallback(() => {
    if (!selectedForm) return;
    const fieldName = `field_${Date.now()}`;
    const updatedSchema = {
      ...selectedForm.schema,
      properties: {
        ...selectedForm.schema.properties,
        [fieldName]: { type: 'string', title: 'New Field' },
      },
    };
    setForms((prev) =>
      prev.map((f) => (f.id === selectedForm.id ? { ...f, schema: updatedSchema } : f)),
    );
  }, [selectedForm]);

  const updateSchema = useCallback((path: string, value: unknown) => {
    if (!selectedForm) return;
    setForms((prev) =>
      prev.map((f) => {
        if (f.id !== selectedForm.id) return f;
        const newSchema = { ...f.schema };
        // Simple path update
        const keys = path.split('.');
        let obj: Record<string, unknown> = newSchema as unknown as Record<string, unknown>;
        for (let i = 0; i < keys.length - 1; i++) {
          obj = obj[keys[i]] as Record<string, unknown>;
        }
        obj[keys[keys.length - 1]] = value;
        return { ...f, schema: newSchema };
      }),
    );
  }, [selectedForm]);

  return (
    <div className="flex h-full">
      {/* Form list sidebar */}
      <div className="w-64 border-r bg-card p-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            表单
          </h3>
          <Button size="sm" variant="outline" onClick={createNewForm}>
            <Plus className="h-3 w-3" />
          </Button>
        </div>
        <div className="space-y-1">
          {forms.map((form) => (
            <button
              key={form.id}
              onClick={() => setSelectedFormId(form.id)}
              className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${
                selectedFormId === form.id
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-accent'
              }`}
            >
              {form.name}
            </button>
          ))}
        </div>
      </div>

      {/* Form editor */}
      <div className="flex-1 overflow-y-auto p-6">
        {selectedForm ? (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <Input
                value={selectedForm.name}
                onChange={(e) =>
                  setForms((prev) =>
                    prev.map((f) => (f.id === selectedForm.id ? { ...f, name: e.target.value } : f)),
                  )
                }
                className="h-8 w-48 text-lg font-bold"
              />
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setShowPreview(!showPreview)}>
                  {showPreview ? <Code className="mr-1 h-4 w-4" /> : <Eye className="mr-1 h-4 w-4" />}
                  {showPreview ? '编辑' : '预览'}
                </Button>
                <Button size="sm" onClick={addField}>添加字段</Button>
              </div>
            </div>

            {showPreview ? (
              <div className="rounded-lg border p-6">
                <FormRenderer schema={selectedForm.schema} onSubmit={(d) => console.log('Form data:', d)} />
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  字段将显示在此处。点击"添加字段"开始构建表单。
                </p>
                <pre className="rounded-md bg-muted p-4 text-xs">
                  {JSON.stringify(selectedForm.schema, null, 2)}
                </pre>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-lg text-muted-foreground">选择或创建一个表单开始编辑</p>
          </div>
        )}
      </div>
    </div>
  );
}
