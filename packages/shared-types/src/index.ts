// ===== Core Type Definitions =====

// --- Application ---
export interface Application {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateApplicationDto {
  name: string;
  description?: string;
}

// --- Data Model ---
export type FieldType = 'string' | 'number' | 'boolean' | 'date' | 'enum' | 'json' | 'relation';

export interface FieldDefinition {
  id: string;
  entityId: string;
  name: string;
  type: FieldType;
  label: string | null;
  required: boolean;
  unique: boolean;
  defaultValue: string | null;
  min: number | null;
  max: number | null;
  enumValues: string[] | null;
  config: Record<string, unknown> | null;
}

export interface EntityDefinition {
  id: string;
  applicationId: string;
  name: string;
  tableName: string;
  description: string | null;
  fields: FieldDefinition[];
  relations: RelationDefinition[];
}

export type RelationType = 'oneToOne' | 'oneToMany' | 'manyToMany';

export interface RelationDefinition {
  id: string;
  sourceEntityId: string;
  targetEntityId: string;
  type: RelationType;
  sourceField: string | null;
  targetField: string | null;
  sourceEntity?: EntityDefinition;
  targetEntity?: EntityDefinition;
}

// --- Page / Designer ---
export interface PageConfig {
  id: string;
  applicationId: string;
  name: string;
  path: string;
  config: PageContent;
  type: 'page' | 'form';
  createdAt: string;
  updatedAt: string;
}

export interface PageContent {
  rootId: string;
  nodes: Record<string, ComponentNode>;
  metadata: {
    title: string;
    description?: string;
    width: number;
    height: number;
  };
}

export interface ComponentNode {
  id: string;
  type: string;
  props: Record<string, unknown>;
  children: string[];
  parentId: string | null;
}

export interface ComponentDefinition {
  type: string;
  name: string;
  icon: string;
  group: 'layout' | 'form' | 'data' | 'business';
  defaultProps: Record<string, unknown>;
  schema: Record<string, unknown>;
}

// --- Form ---
export interface FormConfig {
  id: string;
  pageId: string;
  schema: FormSchema;
  uiSchema: Record<string, unknown>;
}

export interface FormSchema {
  title?: string;
  type: 'object';
  properties: Record<string, FormFieldSchema>;
  required?: string[];
}

export interface FormFieldSchema {
  type: string;
  title: string;
  description?: string;
  default?: unknown;
  enum?: string[];
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  pattern?: string;
}

// --- Workflow ---
export type WorkflowNodeType =
  | 'start'
  | 'end'
  | 'approval'
  | 'condition'
  | 'parallel'
  | 'automatic'
  | 'timer'
  | 'notification';

export interface WorkflowNode {
  id: string;
  type: WorkflowNodeType;
  label: string;
  position: { x: number; y: number };
  config: Record<string, unknown>;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  condition?: string;
}

export interface WorkflowDefinition {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface Workflow {
  id: string;
  applicationId: string;
  name: string;
  definition: WorkflowDefinition;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export type WorkflowStatus = 'running' | 'approved' | 'rejected' | 'cancelled';

export interface WorkflowInstance {
  id: string;
  workflowId: string;
  status: WorkflowStatus;
  data: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

// --- Permission / RBAC ---
export interface Role {
  id: string;
  applicationId: string;
  name: string;
  description: string | null;
  permissions: PermissionConfig;
  isSystem: boolean;
}

export interface PermissionConfig {
  pages: string[];
  actions: string[];
  dataScopes: Record<string, string>;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: string;
  createdAt: string;
}

// --- API Response ---
export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  pageSize: number;
}

// --- Auth ---
export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
