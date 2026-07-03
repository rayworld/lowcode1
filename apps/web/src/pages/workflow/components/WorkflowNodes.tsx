import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { cn } from '@lowcode/ui';
import { Play, CheckCircle2, GitFork, Split, Braces, Bell, Timer, XCircle } from 'lucide-react';

const nodeStyles: Record<string, { color: string; bg: string; border: string; icon: React.ReactNode }> = {
  start: {
    color: 'text-green-700',
    bg: 'bg-green-50',
    border: 'border-green-400',
    icon: <Play className="h-4 w-4" />,
  },
  end: {
    color: 'text-red-700',
    bg: 'bg-red-50',
    border: 'border-red-400',
    icon: <XCircle className="h-4 w-4" />,
  },
  approval: {
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-400',
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  condition: {
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-400',
    icon: <GitFork className="h-4 w-4" />,
  },
  parallel: {
    color: 'text-purple-700',
    bg: 'bg-purple-50',
    border: 'border-purple-400',
    icon: <Split className="h-4 w-4" />,
  },
  automatic: {
    color: 'text-slate-700',
    bg: 'bg-slate-50',
    border: 'border-slate-400',
    icon: <Braces className="h-4 w-4" />,
  },
  notification: {
    color: 'text-indigo-700',
    bg: 'bg-indigo-50',
    border: 'border-indigo-400',
    icon: <Bell className="h-4 w-4" />,
  },
  timer: {
    color: 'text-teal-700',
    bg: 'bg-teal-50',
    border: 'border-teal-400',
    icon: <Timer className="h-4 w-4" />,
  },
};

function BaseNode({ data, selected, type }: NodeProps & { type: string }) {
  const style = nodeStyles[type] || nodeStyles.automatic;
  const config = data.config as Record<string, any> | undefined;
  const subtitle = data.label || type;

  return (
    <div
      className={cn(
        'relative rounded-lg border-2 px-4 py-3 shadow-sm transition-shadow min-w-[160px]',
        style.border,
        style.bg,
        selected && 'ring-2 ring-primary ring-offset-2 shadow-lg',
      )}
    >
      {/* Source handle (top) - only for non-start nodes */}
      {type !== 'start' && (
        <Handle
          type="target"
          position={Position.Top}
          className="!border-2 !border-gray-300 !bg-white !w-3 !h-3"
        />
      )}

      <div className="flex items-center gap-2">
        <div className={cn('rounded p-1', style.color)}>
          {style.icon}
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">
            {data.label as string || type}
          </p>
          {subtitle && data.label && (
            <p className="text-[10px] text-muted-foreground">{type}</p>
          )}
        </div>
      </div>

      {config?.approvalMode && (
        <div className="mt-2 flex gap-1">
          <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] text-blue-700">
            {config.approvalMode}
          </span>
        </div>
      )}

      {/* Target handle (bottom) - only for non-end nodes */}
      {type !== 'end' && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="!border-2 !border-gray-300 !bg-white !w-3 !h-3"
        />
      )}
    </div>
  );
}

export const StartNode = memo((props: NodeProps) => <BaseNode {...props} type="start" />);
export const EndNode = memo((props: NodeProps) => <BaseNode {...props} type="end" />);
export const ApprovalNode = memo((props: NodeProps) => <BaseNode {...props} type="approval" />);
export const ConditionNode = memo((props: NodeProps) => <BaseNode {...props} type="condition" />);
export const ParallelNode = memo((props: NodeProps) => <BaseNode {...props} type="parallel" />);
export const AutomaticNode = memo((props: NodeProps) => <BaseNode {...props} type="automatic" />);
export const NotificationNode = memo((props: NodeProps) => <BaseNode {...props} type="notification" />);
export const TimerNode = memo((props: NodeProps) => <BaseNode {...props} type="timer" />);

export const nodeTypes = {
  start: StartNode,
  end: EndNode,
  approval: ApprovalNode,
  condition: ConditionNode,
  parallel: ParallelNode,
  automatic: AutomaticNode,
  notification: NotificationNode,
  timer: TimerNode,
};

export const NODE_DEFAULTS: Record<string, { label: string; config: Record<string, any> }> = {
  start: { label: '开始', config: {} },
  end: { label: '结束', config: {} },
  approval: { label: '审批', config: { approvalMode: 'or', assigneeType: 'role' } },
  condition: { label: '条件', config: { expression: '' } },
  parallel: { label: '并行', config: {} },
  automatic: { label: '自动操作', config: { actionType: 'http', url: '' } },
  notification: { label: '通知', config: { channel: 'email', template: '' } },
  timer: { label: '定时器', config: { duration: 3600 } },
};
