import { useState, useMemo } from 'react';
import type { EntityDefinition, RelationDefinition } from '@lowcode/shared-types';
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@lowcode/ui';
import { Plus, Trash2, Link2 } from 'lucide-react';

interface RelationDiagramProps {
  entities: EntityDefinition[];
  onCreateRelation: (sourceId: string, targetId: string, type: string) => Promise<void>;
  onDeleteRelation: (relationId: string) => Promise<void>;
}

const RELATION_TYPES = [
  { value: 'oneToOne', label: '1 : 1（一对一）' },
  { value: 'oneToMany', label: '1 : N（一对多）' },
  { value: 'manyToMany', label: 'N : N（多对多）' },
];

const RELATION_COLORS = {
  oneToOne: { line: 'stroke-blue-500', badge: 'bg-blue-100 text-blue-700 border-blue-300' },
  oneToMany: { line: 'stroke-emerald-500', badge: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
  manyToMany: { line: 'stroke-purple-500', badge: 'bg-purple-100 text-purple-700 border-purple-300' },
};

export function RelationDiagram({ entities, onCreateRelation, onDeleteRelation }: RelationDiagramProps) {
  const [showCreator, setShowCreator] = useState(false);
  const [sourceId, setSourceId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [relType, setRelType] = useState('oneToMany');

  // Collect all relations from all entities
  const allRelations = useMemo(() => {
    const map = new Map<string, RelationDefinition & { sourceName: string; targetName: string }>();
    for (const entity of entities) {
      for (const rel of entity.relations || []) {
        const sourceEntity = entities.find((e) => e.id === rel.sourceEntityId);
        const targetEntity = entities.find((e) => e.id === rel.targetEntityId);
        if (sourceEntity && targetEntity) {
          map.set(rel.id, { ...rel, sourceName: sourceEntity.name, targetName: targetEntity.name });
        }
      }
    }
    return Array.from(map.values());
  }, [entities]);

  const handleCreate = async () => {
    if (!sourceId || !targetId) return;
    await onCreateRelation(sourceId, targetId, relType);
    setShowCreator(false);
    setSourceId('');
    setTargetId('');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium">实体关系</h3>
        <Button size="sm" variant="outline" onClick={() => setShowCreator(!showCreator)}>
          <Plus className="mr-1 h-3 w-3" />
          添加关系
        </Button>
      </div>

      {showCreator && (
        <div className="rounded-lg border bg-card p-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">源实体</label>
              <Select value={sourceId} onValueChange={setSourceId}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  {entities.map((e) => (
                    <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">目标实体</label>
              <Select value={targetId} onValueChange={setTargetId}>
                <SelectTrigger><SelectValue placeholder="选择..." /></SelectTrigger>
                <SelectContent>
                  {entities.map((e) => (
                    <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">关系类型</label>
              <Select value={relType} onValueChange={setRelType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {RELATION_TYPES.map((rt) => (
                    <SelectItem key={rt.value} value={rt.value}>{rt.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setShowCreator(false)}>取消</Button>
            <Button size="sm" onClick={handleCreate}>创建关系</Button>
          </div>
        </div>
      )}

      {allRelations.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12">
          <Link2 className="mb-2 h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">暂无关系定义</p>
          <p className="text-xs text-muted-foreground">连接实体以定义数据关系</p>
        </div>
      ) : (
        <>
          {/* ER Diagram-style visualization */}
          <svg className="w-full" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid meet">
            {allRelations.map((rel, idx) => {
              const sourceIdx = entities.findIndex((e) => e.id === rel.sourceEntityId);
              const targetIdx = entities.findIndex((e) => e.id === rel.targetEntityId);
              if (sourceIdx === -1 || targetIdx === -1) return null;

              // Position entities in a circle
              const total = entities.length;
              const angleStep = (2 * Math.PI) / Math.max(total, 1);
              const radius = 140;
              const cx = 400, cy = 200;

              const sAngle = sourceIdx * angleStep - Math.PI / 2;
              const tAngle = targetIdx * angleStep - Math.PI / 2;
              const x1 = cx + radius * Math.cos(sAngle);
              const y1 = cy + radius * Math.sin(sAngle);
              const x2 = cx + radius * Math.cos(tAngle);
              const y2 = cy + radius * Math.sin(tAngle);

              const colors = RELATION_COLORS[rel.type as keyof typeof RELATION_COLORS] || RELATION_COLORS.oneToMany;
              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2 - 16;

              return (
                <g key={rel.id}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} className={colors.line} strokeWidth="2" strokeDasharray={rel.type === 'manyToMany' ? '6,3' : 'none'} />
                  <rect x={midX - 40} y={midY} width={80} height={20} rx={4} className={`fill-white ${colors.badge}`} strokeWidth={1} />
                  <text x={midX} y={midY + 14} textAnchor="middle" className="fill-current text-[10px]" fontSize="10">
                    {rel.type === 'oneToOne' ? '1—1' : rel.type === 'oneToMany' ? '1—N' : 'N—N'}
                  </text>
                </g>
              );
            })}
            {/* Entity labels */}
            {entities.map((e, idx) => {
              const angle = idx * (2 * Math.PI / Math.max(entities.length, 1)) - Math.PI / 2;
              const radius = 140;
              const cx = 400, cy = 200;
              const x = cx + radius * Math.cos(angle);
              const y = cy + radius * Math.sin(angle);
              return (
                <g key={e.id}>
                  <rect x={x - 50} y={y - 14} width={100} height={28} rx={6} className="fill-white stroke-primary/30" strokeWidth={1.5} />
                  <text x={x} y={y + 5} textAnchor="middle" className="fill-foreground text-xs font-medium" fontSize="12">{e.name}</text>
                </g>
              );
            })}
          </svg>

          {/* Relation list */}
          <div className="space-y-2">
            {allRelations.map((rel) => {
              const colors = RELATION_COLORS[rel.type as keyof typeof RELATION_COLORS] || RELATION_COLORS.oneToMany;
              return (
                <div key={rel.id} className="flex items-center justify-between rounded-md border p-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">{rel.sourceName}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${colors.badge}`}>
                      {rel.type === 'oneToOne' ? '1:1' : rel.type === 'oneToMany' ? '1:N' : 'N:N'}
                    </span>
                    <span className="text-sm font-medium">{rel.targetName}</span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onDeleteRelation(rel.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
