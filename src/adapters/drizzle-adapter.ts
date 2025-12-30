import { BaseEntity, CreateInput, UpdateInput } from '../core/types';
import { IModel } from '../core/interfaces';

export class DrizzleAdapter<T extends BaseEntity<T>> implements IModel<T> {
  /**
   * @param db A instância do banco Drizzle
   * @param table A definição da tabela Drizzle schema
   * @param eq A função 'eq' do Drizzle (necessária para WHERE clauses)
   */
  constructor(
      private db: any, 
      private table: any, 
      private eq: (col: any, val: any) => any
  ) {}

  async create(data: CreateInput<T>): Promise<T> {
    const [inserted] = await this.db.insert(this.table).values(data).returning();
    return this.mapToDomain(inserted);
  }

  async findById(id: T['id']): Promise<T | null> {
    const [found] = await this.db
      .select()
      .from(this.table)
      .where(this.eq(this.table.id, id as string));
    
    return found ? this.mapToDomain(found) : null;
  }

  async findOne(filter: Partial<T>): Promise<T | null> {
    // Implementação simplificada. Consultas dinâmicas complexas no Drizzle
    // requerem construção manual de filtros com and().
    // Aqui assumimos que filter tem ao menos 1 chave ou pegamos o primeiro.
    
    // WIP: Apenas um exemplo básico
    const query = this.db.select().from(this.table);
    // TODO: Adicionar lógica de filtro aqui
    
    const [found] = await query;
    return found ? this.mapToDomain(found) : null;
  }

  async find(filter?: Partial<T>): Promise<T[]> {
    const result = await this.db.select().from(this.table);
    // TODO: Adicionar filtro
    return result.map((r: any) => this.mapToDomain(r));
  }

  async updateOne(id: T['id'], data: UpdateInput<T>): Promise<T | null> {
    const [updated] = await this.db
      .update(this.table)
      .set(data)
      .where(this.eq(this.table.id, id as string))
      .returning();
    
    return updated ? this.mapToDomain(updated) : null;
  }

  async remove(id: T['id']): Promise<boolean> {
    const [deleted] = await this.db
      .delete(this.table)
      .where(this.eq(this.table.id, id as string))
      .returning({ id: this.table.id });
      
    return !!deleted;
  }

  private mapToDomain(raw: any): T {
    return { ...raw, id: raw.id } as T;
  }
}
