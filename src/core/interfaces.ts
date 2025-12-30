import { BaseEntity, CreateInput, UpdateInput } from './types';

export interface IModel<T extends BaseEntity<T>> {
  /**
   * Cria um novo registro.
   * Equivalente ao Model.create() do Mongoose.
   */
  create(data: CreateInput<T>): Promise<T>;

  /**
   * Busca por ID.
   * Equivalente ao Model.findById() do Mongoose.
   */
  findById(id: T['id']): Promise<T | null>;

  /**
   * Busca um único registro baseado em filtros.
   * Equivalente ao Model.findOne() do Mongoose.
   */
  findOne(filter: Partial<T>): Promise<T | null>;

  /**
   * Busca múltiplos registros.
   * Equivalente ao Model.find() do Mongoose.
   */
  find(filter?: Partial<T>): Promise<T[]>;

  /**
   * Atualiza um registro pelo ID.
   * Adaptado para retornar a nova versão (como { new: true } do Mongoose).
   */
  updateOne(id: T['id'], data: UpdateInput<T>): Promise<T | null>;

  /**
   * Remove um registro pelo ID.
   * Retorna true se deletou, false se não encontrou.
   */
  remove(id: T['id']): Promise<boolean>;
}
