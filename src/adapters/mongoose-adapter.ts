import { BaseEntity, CreateInput, UpdateInput } from '../core/types';
import { IModel } from '../core/interfaces';

// Interface mínima para um Mongoose Model para evitar depedência hardcoded de 'mongoose'
export interface MongooseModelLike<T> {
  create(doc: any): Promise<T>;
  findById(id: any): Promise<any | null>; // Retorna Document
  findOne(filter: any): Promise<any | null>;
  find(filter: any): Promise<any[]>;
  findByIdAndUpdate(id: any, update: any, options: { new: true }): Promise<any | null>;
  findByIdAndDelete(id: any): Promise<any | null>;
}

export class MongooseAdapter<T extends BaseEntity<T>> implements IModel<T> {
  constructor(private model: MongooseModelLike<any>) {}

  async create(data: CreateInput<T>): Promise<T> {
    const created = await this.model.create(data);
    return this.mapToDomain(created);
  }

  async findById(id: T['id']): Promise<T | null> {
    const found = await this.model.findById(id);
    return found ? this.mapToDomain(found) : null;
  }

  async findOne(filter: Partial<T>): Promise<T | null> {
    const found = await this.model.findOne(filter);
    return found ? this.mapToDomain(found) : null;
  }

  async find(filter?: Partial<T>): Promise<T[]> {
    const docs = await this.model.find(filter || {});
    return docs.map((d: any) => this.mapToDomain(d));
  }

  async updateOne(id: T['id'], data: UpdateInput<T>): Promise<T | null> {
    const updated = await this.model.findByIdAndUpdate(id, data, { new: true });
    return updated ? this.mapToDomain(updated) : null;
  }

  async remove(id: T['id']): Promise<boolean> {
    const deleted = await this.model.findByIdAndDelete(id);
    return !!deleted;
  }

  private mapToDomain(doc: any): T {
    const obj = doc.toObject ? doc.toObject() : doc;
    // Mongoose usa _id, precisamos mapear para id
    if (obj._id && !obj.id) {
        obj.id = obj._id.toString();
    }
    // Remove _id e __v se existirem
    delete obj._id;
    delete obj.__v;
    
    return obj as T;
  }
}
