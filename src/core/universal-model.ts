import { BaseEntity, CreateInput, UpdateInput } from './types';
import { IModel } from './interfaces';

export class UniversalModel<T extends BaseEntity<T>> implements IModel<T> {
  private adapter: IModel<T> | null = null;

  constructor(public readonly entityName: string) {}

  /**
   * Configura o adaptador específico para esta entidade.
   * Isso deve ser chamado na inicialização da aplicação (Layer de Infraestrutura).
   */
  setAdapter(adapter: IModel<T>) {
    this.adapter = adapter;
  }

  private getAdapter(): IModel<T> {
    if (!this.adapter) {
      throw new Error(`No adapter configured for entity: ${this.entityName}. Please call setAdapter() first.`);
    }
    return this.adapter;
  }

  async create(data: CreateInput<T>): Promise<T> {
    return this.getAdapter().create(data);
  }

  async findById(id: T['id']): Promise<T | null> {
    return this.getAdapter().findById(id);
  }

  async findOne(filter: Partial<T>): Promise<T | null> {
    return this.getAdapter().findOne(filter);
  }

  async find(filter?: Partial<T>): Promise<T[]> {
    return this.getAdapter().find(filter);
  }

  async updateOne(id: T['id'], data: UpdateInput<T>): Promise<T | null> {
    return this.getAdapter().updateOne(id, data);
  }

  async remove(id: T['id']): Promise<boolean> {
    return this.getAdapter().remove(id);
  }
}

/**
 * Factory function para criar um Universal Model
 */
export function createUniversalModel<T extends BaseEntity<T>>(entityName: string): UniversalModel<T> {
  return new UniversalModel<T>(entityName);
}
