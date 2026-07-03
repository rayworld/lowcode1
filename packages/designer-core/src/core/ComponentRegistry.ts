import type { ComponentDefinition } from '@lowcode/shared-types';

class ComponentRegistry {
  private static instance: ComponentRegistry;
  private components: Map<string, ComponentDefinition> = new Map();

  private constructor() {}

  static getInstance(): ComponentRegistry {
    if (!ComponentRegistry.instance) {
      ComponentRegistry.instance = new ComponentRegistry();
    }
    return ComponentRegistry.instance;
  }

  register(definition: ComponentDefinition): void {
    if (this.components.has(definition.type)) {
      console.warn(`Component type "${definition.type}" already registered. Overwriting.`);
    }
    this.components.set(definition.type, definition);
  }

  registerMany(definitions: ComponentDefinition[]): void {
    definitions.forEach((def) => this.register(def));
  }

  get(type: string): ComponentDefinition | undefined {
    return this.components.get(type);
  }

  getAll(): ComponentDefinition[] {
    return Array.from(this.components.values());
  }

  getByGroup(group: ComponentDefinition['group']): ComponentDefinition[] {
    return this.getAll().filter((c) => c.group === group);
  }

  has(type: string): boolean {
    return this.components.has(type);
  }
}

export { ComponentRegistry };
