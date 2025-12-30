import { BaseEntity, CreateInput, UpdateInput } from '../core/types';
import { IModel } from '../core/interfaces';

// Mock dos tipos do Prisma Client
export type PrismaDelegateLike = {
  create: (args: any) => Promise<any>;
  findUnique: (args: any) => Promise<any>;
  findFirst: (args: any) => Promise<any>;
  findMany: (args: any) => Promise<any[]>;
  update: (args: any) => Promise<any>;
  delete: (args: any) => Promise<any>;
};

export class PrismaAdapter<T extends BaseEntity<T>> implements IModel<T> {
  constructor(private delegate: PrismaDelegateLike) {}

  async create(data: CreateInput<T>): Promise<T> {
    const created = await this.delegate.create({
      data: data,
    });
    return this.mapToDomain(created);
  }

  async findById(id: T['id']): Promise<T | null> {
    const found = await this.delegate.findUnique({
      where: { id: id as string },
    });
    return found ? this.mapToDomain(found) : null;
  }

  async findOne(filter: Partial<T>): Promise<T | null> {
    const found = await this.delegate.findFirst({
      where: filter,
    });
    return found ? this.mapToDomain(found) : null;
  }

  async find(filter?: Partial<T>): Promise<T[]> {
    const items = await this.delegate.findMany({
      where: filter,
    });
    return items.map((i: any) => this.mapToDomain(i));
  }

  async updateOne(id: T['id'], data: UpdateInput<T>): Promise<T | null> {
    try {
      const updated = await this.delegate.update({
        where: { id: id as string },
        data: data,
      });
      return this.mapToDomain(updated);
    } catch (error) {
      return null;
    }
  }

  async remove(id: T['id']): Promise<boolean> {
    try {
      await this.delegate.delete({
        where: { id: id as string },
      });
      return true;
    } catch {
      return false;
    }
  }

  private mapToDomain(raw: any): T {
    return {
      ...raw,
      id: raw.id, // Assumindo que Prisma retorna id compatível
    } as T;
  }
}
