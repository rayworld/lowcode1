import { useCallback } from 'react';
import type { Node } from '@xyflow/react';
import { Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Switch, Label, Button, Separator, PropertyPanel, PropertySection, PropertyRow } from '@lowcode/ui';
import { Trash2 } from 'lucide-react';

interface NodeConfigPanelProps {
  node: Node | null;
  onUpdateNode: (nodeId: string, data: Record<string, unknown>) => void;
  onDeleteNode: (nodeId: string) => void;
}

function ApprovalConfig({
  config,
  onChange,
}: {
  config: Record<string, any>;
  onChange: (key: string, value: any) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">审批模式</label>
        <Select value={config.approvalMode || 'or'} onValueChange={(v) => onChange('approvalMode', v)}>
          <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="or" className="text-xs">或（任一审批通过）</SelectItem>
            <SelectItem value="and" className="text-xs">与（全部审批通过）</SelectItem>
            <SelectItem value="sequential" className="text-xs">依次审批</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">审批人类型</label>
        <Select value={config.assigneeType || 'role'} onValueChange={(v) => onChange('assigneeType', v)}>
          <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="role" className="text-xs">角色</SelectItem>
            <SelectItem value="user" className="text-xs">指定用户</SelectItem>
            <SelectItem value="manager" className="text-xs">上级主管</SelectItem>
            <SelectItem value="variable" className="text-xs">引用变量</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">审批人</label>
        <Input
          value={config.assignee || ''}
          onChange={(e) => onChange('assignee', e.target.value)}
          className="h-7 text-xs"
          placeholder="admin / {{creator}}"
        />
      </div>
    </div>
  );
}

function ConditionConfig({
  config,
  onChange,
}: {
  config: Record<string, any>;
  onChange: (key: string, value: any) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">条件表达式</label>
        <textarea
          value={config.expression || ''}
          onChange={(e) => onChange('expression', e.target.value)}
          className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs font-mono shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          placeholder="data.amount > 1000"
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">条件为真时的标签</label>
        <Input
          value={config.trueLabel || '已通过'}
          onChange={(e) => onChange('trueLabel', e.target.value)}
          className="h-7 text-xs"
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">条件为假时的标签</label>
        <Input
          value={config.falseLabel || '已拒绝'}
          onChange={(e) => onChange('falseLabel', e.target.value)}
          className="h-7 text-xs"
        />
      </div>
    </div>
  );
}

function AutomaticConfig({
  config,
  onChange,
}: {
  config: Record<string, any>;
  onChange: (key: string, value: any) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">操作类型</label>
        <Select value={config.actionType || 'http'} onValueChange={(v) => onChange('actionType', v)}>
          <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="http" className="text-xs">HTTP 请求</SelectItem>
            <SelectItem value="db" className="text-xs">数据库</SelectItem>
            <SelectItem value="script" className="text-xs">脚本</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {(config.actionType === 'http' || !config.actionType) && (
        <>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">URL 地址</label>
            <Input
              value={config.url || ''}
              onChange={(e) => onChange('url', e.target.value)}
              className="h-7 text-xs font-mono"
              placeholder="https://api.example.com/webhook"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-muted-foreground">请求方法</label>
            <Select value={config.method || 'POST'} onValueChange={(v) => onChange('method', v)}>
              <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => (
                  <SelectItem key={m} value={m} className="text-xs">{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </>
      )}
    </div>
  );
}

function NotificationConfig({
  config,
  onChange,
}: {
  config: Record<string, any>;
  onChange: (key: string, value: any) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">通知渠道</label>
        <Select value={config.channel || 'email'} onValueChange={(v) => onChange('channel', v)}>
          <SelectTrigger className="h-7 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="email" className="text-xs">邮件</SelectItem>
            <SelectItem value="sms" className="text-xs">短信</SelectItem>
            <SelectItem value="in-app" className="text-xs">应用内</SelectItem>
            <SelectItem value="webhook" className="text-xs">Webhook</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">通知模板</label>
        <Input
          value={config.template || ''}
          onChange={(e) => onChange('template', e.target.value)}
          className="h-7 text-xs"
          placeholder="approval_notification"
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">接收人</label>
        <Input
          value={config.recipients || ''}
          onChange={(e) => onChange('recipients', e.target.value)}
          className="h-7 text-xs"
          placeholder="{{creator}}, admin"
        />
      </div>
    </div>
  );
}

function TimerConfig({
  config,
  onChange,
}: {
  config: Record<string, any>;
  onChange: (key: string, value: any) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">持续时间（秒）</label>
        <Input
          type="number"
          value={config.duration || 3600}
          onChange={(e) => onChange('duration', parseInt(e.target.value) || 3600)}
          className="h-7 text-xs"
        />
      </div>
    </div>
  );
}

const CONFIG_RENDERERS: Record<string, React.FC<{ config: Record<string, any>; onChange: (key: string, value: any) => void }>> = {
  approval: ApprovalConfig,
  condition: ConditionConfig,
  automatic: AutomaticConfig,
  notification: NotificationConfig,
  timer: TimerConfig,
};

export function NodeConfigPanel({ node, onUpdateNode, onDeleteNode }: NodeConfigPanelProps) {
  const config = (node?.data?.config as Record<string, any>) || {};
  const nodeLabel = (node?.data?.label as string) || '';
  const ConfigRenderer = node ? CONFIG_RENDERERS[node.type] : null;

  const handleLabelChange = useCallback(
    (value: string) => {
      if (node) onUpdateNode(node.id, { ...config, label: value });
    },
    [node, config, onUpdateNode],
  );

  const handleConfigChange = useCallback(
    (key: string, value: any) => {
      if (node) onUpdateNode(node.id, { ...config, [key]: value });
    },
    [node, config, onUpdateNode],
  );

  if (!node) {
    return (
      <PropertyPanel title="节点配置" empty emptyMessage="选择一个节点进行配置" />
    );
  }

  return (
    <PropertyPanel title="节点配置" className="w-72">
      <PropertySection title={node.type.charAt(0).toUpperCase() + node.type.slice(1)}>
        <PropertyRow label="标签">
          <Input
            value={nodeLabel}
            onChange={(e) => handleLabelChange(e.target.value)}
            className="h-7 text-xs"
          />
        </PropertyRow>
        <PropertyRow label="ID">
          <span className="truncate text-xs text-muted-foreground font-mono">{node.id}</span>
        </PropertyRow>
      </PropertySection>

      <Separator />

      {ConfigRenderer && (
        <PropertySection title="配置">
          <ConfigRenderer config={config} onChange={handleConfigChange} />
        </PropertySection>
      )}

      <Separator />

      <div className="pt-2">
        <Button
          variant="destructive"
          size="sm"
          className="w-full"
          onClick={() => onDeleteNode(node.id)}
        >
          <Trash2 className="mr-1.5 h-3.5 w-3.5" /> 删除节点
        </Button>
      </div>
    </PropertyPanel>
  );
}
