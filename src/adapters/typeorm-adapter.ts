import { BaseEntity, CreateInput, UpdateInput } from '../core/types';
import { IModel } from '../core/interfaces';

// Mock TypeORM Repository
export interface TypeOrmRepositoryLike {
  save(entity: any): Promise<any>;
  findOneBy(where: any): Promise<any>;
  findBy(where: any): Promise<any[]>;
  delete(id: any): Promise<{ affected?: number }>;
}

export class TypeOrmAdapter<T extends BaseEntity<T>> implements IModel<T> {
  constructor(private repo: TypeOrmRepositoryLike) {}

  async create(data: CreateInput<T>): Promise<T> {
    const saved = await this.repo.save(data);
    return this.mapToDomain(saved);
  }

  async findById(id: T['id']): Promise<T | null> {
    const found = await this.repo.findOneBy({ id: id as string });
    return found ? this.mapToDomain(found) : null;
  }

  async findOne(filter: Partial<T>): Promise<T | null> {
    const found = await this.repo.findOneBy(filter);
    return found ? this.mapToDomain(found) : null;
  }

  async find(filter?: Partial<T>): Promise<T[]> {
    const found = await this.repo.findBy(filter || {});
    return found.map((f: any) => this.mapToDomain(f));
  }

  async updateOne(id: T['id'], data: UpdateInput<T>): Promise<T | null> {
    const existing = await this.repo.findOneBy({ id: id as string });
    if (!existing) return null;

    const merged = { ...existing, ...data };
    const saved = await this.repo.save(merged);
    return this.mapToDomain(saved);
  }

  async remove(id: T['id']): Promise<boolean> {
    const result = await this.repo.delete(id as string);
    return (result.affected ?? 0) > 0;
  }

  private mapToDomain(raw: any): T {
    return { ...raw, id: raw.id } as T;
  }
}
