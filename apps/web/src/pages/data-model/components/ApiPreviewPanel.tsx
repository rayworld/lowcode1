import { useMemo } from 'react';
import type { EntityDefinition } from '@lowcode/shared-types';
import { generateRestApi } from '@lowcode/data-model-core';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@lowcode/ui';
import { Code, Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface ApiPreviewPanelProps {
  entities: EntityDefinition[];
}

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: 'bg-green-100 text-green-700',
    POST: 'bg-blue-100 text-blue-700',
    PATCH: 'bg-orange-100 text-orange-700',
    DELETE: 'bg-red-100 text-red-700',
  };
  return (
    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${colors[method] || 'bg-gray-100'}`}>
      {method}
    </span>
  );
}

function GeneratedApiList({ entity, basePath }: { entity: EntityDefinition; basePath: string }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const api = useMemo(() => generateRestApi(entity, basePath), [entity, basePath]);

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div>
      <h4 className="mb-2 text-sm font-medium">{entity.name}</h4>
      <div className="space-y-1">
        {api.endpoints.map((ep) => {
          const curlCmd = `curl -X ${ep.method} http://localhost:3000/api${ep.path}`;
          const copyId = `${entity.id}-${ep.method}-${ep.path}`;
          return (
            <div key={copyId} className="group flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-xs font-mono">
              <MethodBadge method={ep.method} />
              <span className="flex-1 text-muted-foreground">{ep.path}</span>
              <button
                onClick={() => copyToClipboard(curlCmd, copyId)}
                className="opacity-0 transition-opacity group-hover:opacity-100"
              >
                {copiedId === copyId ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ApiPreviewPanel({ entities }: ApiPreviewPanelProps) {
  const basePath = '/api/applications/:appId/data';
  const [activeTab, setActiveTab] = useState('endpoints');

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Code className="h-4 w-4 text-muted-foreground" />
        <h3 className="text-sm font-medium">自动生成 API</h3>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="endpoints">接口列表</TabsTrigger>
          <TabsTrigger value="schema">Prisma 模型</TabsTrigger>
        </TabsList>

        <TabsContent value="endpoints" className="mt-4 space-y-6">
          {entities.length === 0 ? (
            <p className="text-sm text-muted-foreground">创建实体后可查看自动生成的 API 接口</p>
          ) : (
            entities.map((entity) => (
              <GeneratedApiList key={entity.id} entity={entity} basePath={basePath} />
            ))
          )}
        </TabsContent>

        <TabsContent value="schema" className="mt-4">
          {entities.length === 0 ? (
            <p className="text-sm text-muted-foreground">创建实体后可查看自动生成的 Prisma 模型</p>
          ) : (
            <pre className="overflow-x-auto rounded-md bg-muted p-4 text-xs leading-relaxed">
              <code>{'// Auto-generated Prisma Schema\n'}{entities.map(e => {
                const lines = [`model ${e.name} {`];
                lines.push(`  id        String   @id @default(uuid())`);
                e.fields.forEach(f => {
                  const typeMap: Record<string, string> = { string: 'String', number: 'Float', boolean: 'Boolean', date: 'DateTime', enum: 'String', json: 'Json' };
                  const t = typeMap[f.type] || 'String';
                  lines.push(`  ${f.name} ${t}${f.required ? '' : '?'}${f.unique ? ' @unique' : ''}`);
                });
                lines.push(`  createdAt DateTime @default(now())`);
                lines.push(`  updatedAt DateTime @updatedAt`);
                lines.push(`}\n`);
                return lines.join('\n');
              }).join('\n')}</code>
            </pre>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
