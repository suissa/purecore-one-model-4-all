/**
 * @purecore/one-model-4-all - Extended Interfaces
 *
 * Interface estendida inspirada no Mongoose/MongoDB com suporte completo
 * para operações avançadas: aggregations, bulk, transactions, projections, etc.
 *
 * DECISÃO ARQUITETURAL:
 * - Nomenclatura 100% compatible com MongoDB/Mongoose para facilitar migração
 * - Métodos encadeáveis (fluent API) para queries complexas
 * - Suporte a operadores ($gt, $lt, $in, etc) traduzidos para SQL
 */

import { BaseEntity, CreateInput, UpdateInput, EntityId } from "./types";

// ============================================================================
// TIPOS PARA QUERY OPERATORS (Estilo MongoDB)
// ============================================================================

/** Operadores de comparação estilo MongoDB */
export type ComparisonOperator<T> = {
  $eq?: T;
  $ne?: T;
  $gt?: T;
  $gte?: T;
  $lt?: T;
  $lte?: T;
  $in?: T[];
  $nin?: T[];
  $like?: string; // SQL LIKE - extensão para SQL
  $ilike?: string; // Case insensitive LIKE (PostgreSQL)
  $between?: [T, T]; // SQL BETWEEN - extensão para SQL
  $isNull?: boolean;
  $isNotNull?: boolean;
};

/** Operadores lógicos */
export type LogicalOperator<T> = {
  $and?: FilterQuery<T>[];
  $or?: FilterQuery<T>[];
  $not?: FilterQuery<T>;
};

/** Query Filter completo (estilo MongoDB) */
export type FilterQuery<T> = {
  [K in keyof T]?: T[K] | ComparisonOperator<T[K]>;
} & LogicalOperator<T>;

// ============================================================================
// TIPOS PARA PROJECTIONS
// ============================================================================

/** Projection para selecionar campos específicos (1 = include, 0 = exclude) */
export type ProjectionType<T> = {
  [K in keyof T]?: 1 | 0 | true | false;
};

// ============================================================================
// TIPOS PARA SORTING
// ============================================================================

/** Ordenação estilo MongoDB */
export type SortOrder = 1 | -1 | "asc" | "desc" | "ASC" | "DESC";
export type SortQuery<T> = {
  [K in keyof T]?: SortOrder;
} & Record<string, SortOrder>;

// ============================================================================
// TIPOS PARA POPULATION/RELATIONS
// ============================================================================

/** Definição de relation para populate */
export interface PopulateOptions<T = any> {
  path: keyof T | string;
  select?: string[] | ProjectionType<any>;
  match?: FilterQuery<any>;
  options?: QueryOptions<any>;
  populate?: PopulateOptions<any> | PopulateOptions<any>[];
}

// ============================================================================
// TIPOS PARA AGGREGATION PIPELINE
// ============================================================================

/** Stage de Aggregation (inspirado no MongoDB) */
export type AggregationStage<T = any> =
  | { $match: FilterQuery<T> | Record<string, any> }
  | { $group: GroupStage<T> | Record<string, any> }
  | { $sort: SortQuery<T> | Record<string, any> }
  | { $limit: number }
  | { $skip: number }
  | { $project: ProjectionType<T> | Record<string, any> }
  | { $count: string }
  | { $unwind: string | { path: string; preserveNullAndEmptyArrays?: boolean } }
  | { $lookup: LookupStage }
  | { $addFields: Record<string, any> }
  | { $set: Record<string, any> }
  | { $unset: string | string[] };

/** Group stage com accumulators */
export interface GroupStage<T = any> {
  _id: keyof T | null | Record<string, any>;
  [key: string]: any; // Accumulators: $sum, $avg, $min, $max, $count, etc.
}

/** Lookup stage para JOINs */
export interface LookupStage {
  from: string;
  localField: string;
  foreignField: string;
  as: string;
}

// ============================================================================
// TIPOS PARA BULK OPERATIONS
// ============================================================================

/** Operação de Bulk Write */
export type BulkWriteOperation<T> =
  | { insertOne: { document: CreateInput<T> } }
  | {
      updateOne: {
        filter: FilterQuery<T>;
        update: UpdateInput<T>;
        upsert?: boolean;
      };
    }
  | {
      updateMany: {
        filter: FilterQuery<T>;
        update: UpdateInput<T>;
        upsert?: boolean;
      };
    }
  | { deleteOne: { filter: FilterQuery<T> } }
  | { deleteMany: { filter: FilterQuery<T> } }
  | {
      replaceOne: {
        filter: FilterQuery<T>;
        replacement: CreateInput<T>;
        upsert?: boolean;
      };
    };

/** Resultado de Bulk Write */
export interface BulkWriteResult {
  insertedCount: number;
  matchedCount: number;
  modifiedCount: number;
  deletedCount: number;
  upsertedCount: number;
  upsertedIds: Record<number, any>;
  acknowledged: boolean;
}

// ============================================================================
// TIPOS PARA QUERY OPTIONS
// ============================================================================

/** Opções de Query */
export interface QueryOptions<T> {
  limit?: number;
  skip?: number;
  sort?: SortQuery<T>;
  projection?: ProjectionType<T>;
  populate?: PopulateOptions<T> | PopulateOptions<T>[];
  lean?: boolean; // Retorna objeto plano sem métodos
  timeout?: number; // Timeout em ms
  hint?: Record<string, 1 | -1>; // Index hint
  explain?: boolean; // Retorna explain plan
  comment?: string; // Comentário para logging
  readPreference?: "primary" | "secondary"; // Para replicas
  session?: TransactionSession; // Para transactions
  distinct?: keyof T; // Distinct values
}

/** Opções para Update */
export interface UpdateOptions {
  upsert?: boolean;
  returnDocument?: "before" | "after";
  session?: TransactionSession;
  timestamps?: boolean; // Auto-update updatedAt
  arrayFilters?: Record<string, any>[];
}

/** Opções para Delete */
export interface DeleteOptions {
  session?: TransactionSession;
  limit?: number; // Para deleteMany limitado
}

// ============================================================================
// TIPOS PARA TRANSACTIONS
// ============================================================================

/** Sessão de Transaction */
export interface TransactionSession {
  id: string;
  startTime: Date;
  status: "active" | "committed" | "aborted";
}

/** Opções de Transaction */
export interface TransactionOptions {
  isolationLevel?:
    | "read uncommitted"
    | "read committed"
    | "repeatable read"
    | "serializable";
  timeout?: number;
  readOnly?: boolean;
}

// ============================================================================
// TIPOS PARA RESULTADOS
// ============================================================================

/** Resultado de Update */
export interface UpdateResult {
  acknowledged: boolean;
  matchedCount: number;
  modifiedCount: number;
  upsertedId?: any;
}

/** Resultado de Delete */
export interface DeleteResult {
  acknowledged: boolean;
  deletedCount: number;
}

/** Resultado de Count */
export interface CountResult {
  count: number;
  estimate?: boolean;
}

// ============================================================================
// INTERFACE ESTENDIDA DO MODEL
// ============================================================================

/**
 * Interface Estendida do Model com todas as funcionalidades
 * baseada no Mongoose mas adaptada para SQL ORMs
 */
export interface IModelExtended<T extends BaseEntity<T>> {
  // ==================== CRUD BÁSICO ====================

  /** Cria um novo documento */
  create(data: CreateInput<T>): Promise<T>;

  /** Cria múltiplos documentos */
  insertMany(docs: CreateInput<T>[]): Promise<T[]>;

  /** Busca por ID */
  findById(id: T["id"], options?: QueryOptions<T>): Promise<T | null>;

  /** Busca um documento */
  findOne(filter: FilterQuery<T>, options?: QueryOptions<T>): Promise<T | null>;

  /** Busca múltiplos documentos */
  find(filter?: FilterQuery<T>, options?: QueryOptions<T>): Promise<T[]>;

  /** Busca todos (alias para find sem filtro) */
  findAll(options?: QueryOptions<T>): Promise<T[]>;

  // ==================== UPDATE OPERATIONS ====================

  /** Atualiza um documento por ID */
  updateById(
    id: T["id"],
    update: UpdateInput<T>,
    options?: UpdateOptions
  ): Promise<T | null>;

  /** Busca e atualiza um documento */
  findOneAndUpdate(
    filter: FilterQuery<T>,
    update: UpdateInput<T>,
    options?: UpdateOptions
  ): Promise<T | null>;

  /** Atualiza um documento (retorna resultado) */
  updateOne(
    filter: FilterQuery<T>,
    update: UpdateInput<T>,
    options?: UpdateOptions
  ): Promise<UpdateResult>;

  /** Atualiza múltiplos documentos */
  updateMany(
    filter: FilterQuery<T>,
    update: UpdateInput<T>,
    options?: UpdateOptions
  ): Promise<UpdateResult>;

  /** Substitui um documento completamente */
  replaceOne(
    filter: FilterQuery<T>,
    replacement: CreateInput<T>,
    options?: UpdateOptions
  ): Promise<T | null>;

  /** Busca e substitui */
  findOneAndReplace(
    filter: FilterQuery<T>,
    replacement: CreateInput<T>,
    options?: UpdateOptions
  ): Promise<T | null>;

  // ==================== DELETE OPERATIONS ====================

  /** Remove por ID */
  deleteById(id: T["id"], options?: DeleteOptions): Promise<boolean>;

  /** Remove um documento */
  deleteOne(
    filter: FilterQuery<T>,
    options?: DeleteOptions
  ): Promise<DeleteResult>;

  /** Remove múltiplos documentos */
  deleteMany(
    filter: FilterQuery<T>,
    options?: DeleteOptions
  ): Promise<DeleteResult>;

  /** Busca e remove */
  findOneAndDelete(
    filter: FilterQuery<T>,
    options?: DeleteOptions
  ): Promise<T | null>;

  /** Alias do Mongoose para delete */
  remove(
    filter: FilterQuery<T>,
    options?: DeleteOptions
  ): Promise<DeleteResult>;

  // ==================== COUNT & EXISTS ====================

  /** Conta documentos */
  countDocuments(filter?: FilterQuery<T>): Promise<number>;

  /** Contagem estimada (rápida) */
  estimatedDocumentCount(): Promise<number>;

  /** Verifica se existe */
  exists(filter: FilterQuery<T>): Promise<boolean>;

  // ==================== DISTINCT ====================

  /** Retorna valores distintos de um campo */
  distinct<K extends keyof T>(
    field: K,
    filter?: FilterQuery<T>
  ): Promise<T[K][]>;

  // ==================== AGGREGATION ====================

  /** Executa aggregation pipeline */
  aggregate<R = any>(pipeline: AggregationStage<T>[]): Promise<R[]>;

  // ==================== BULK OPERATIONS ====================

  /** Executa operações em bulk */
  bulkWrite(operations: BulkWriteOperation<T>[]): Promise<BulkWriteResult>;

  // ==================== UPSERT ====================

  /** Busca e cria se não existir */
  findOrCreate(
    filter: FilterQuery<T>,
    doc: CreateInput<T>
  ): Promise<{ doc: T; created: boolean }>;

  /** Upsert - atualiza ou insere */
  upsert(filter: FilterQuery<T>, update: UpdateInput<T>): Promise<T>;

  // ==================== TRANSACTIONS ====================

  /** Inicia uma transaction */
  startSession(options?: TransactionOptions): Promise<TransactionSession>;

  /** Executa operações dentro de uma transaction */
  withTransaction<R>(
    fn: (session: TransactionSession) => Promise<R>,
    options?: TransactionOptions
  ): Promise<R>;

  // ==================== QUERY BUILDER (Fluent API) ====================

  /** Retorna um query builder encadeável */
  query(): IQueryBuilder<T>;

  // ==================== RAW QUERIES ====================

  /** Executa query SQL raw */
  raw<R = any>(sql: string, params?: any[]): Promise<R[]>;

  // ==================== UTILITIES ====================

  /** Hydrata um objeto raw para entidade */
  hydrate(doc: Record<string, any>): T;

  /** Valida dados antes de inserir */
  validate(data: CreateInput<T>): Promise<boolean>;

  /** Nome da tabela/collection */
  readonly tableName: string;

  /** Schema da entidade */
  readonly schema?: Record<string, any>;
}

// ============================================================================
// QUERY BUILDER INTERFACE (Fluent API)
// ============================================================================

/**
 * Query Builder com API fluente encadeável
 *
 * DECISÃO ARQUITETURAL:
 * Uso de padrão Builder com lazy evaluation - as queries só são executadas
 * quando chamado exec(), lean(), ou ao aguardar a Promise.
 * Isso permite otimizações como query batching e cache de queries.
 */
export interface IQueryBuilder<T extends BaseEntity<T>> extends Promise<T[]> {
  // Filtering
  where(filter: FilterQuery<T>): IQueryBuilder<T>;
  equals(field: keyof T, value: any): IQueryBuilder<T>;
  ne(field: keyof T, value: any): IQueryBuilder<T>;
  gt(field: keyof T, value: any): IQueryBuilder<T>;
  gte(field: keyof T, value: any): IQueryBuilder<T>;
  lt(field: keyof T, value: any): IQueryBuilder<T>;
  lte(field: keyof T, value: any): IQueryBuilder<T>;
  in(field: keyof T, values: any[]): IQueryBuilder<T>;
  nin(field: keyof T, values: any[]): IQueryBuilder<T>;
  regex(field: keyof T, pattern: string | RegExp): IQueryBuilder<T>;

  // Logical
  and(conditions: FilterQuery<T>[]): IQueryBuilder<T>;
  or(conditions: FilterQuery<T>[]): IQueryBuilder<T>;
  nor(conditions: FilterQuery<T>[]): IQueryBuilder<T>;

  // Pagination & Sorting
  sort(order: SortQuery<T>): IQueryBuilder<T>;
  limit(n: number): IQueryBuilder<T>;
  skip(n: number): IQueryBuilder<T>;

  // Projection
  select(fields: ProjectionType<T> | string | string[]): IQueryBuilder<T>;
  projection(proj: ProjectionType<T>): IQueryBuilder<T>;

  // Population/Relations
  populate(options: PopulateOptions<T> | string | string[]): IQueryBuilder<T>;

  // Execution options
  lean(): IQueryBuilder<T>;
  explain(): Promise<Record<string, any>>;
  hint(indexHint: Record<string, 1 | -1>): IQueryBuilder<T>;
  comment(text: string): IQueryBuilder<T>;
  timeout(ms: number): IQueryBuilder<T>;

  // Cursor-based iteration
  cursor(): AsyncIterableIterator<T>;
  batchSize(size: number): IQueryBuilder<T>;

  // Execution
  exec(): Promise<T[]>;
  then<TResult1 = T[], TResult2 = never>(
    onfulfilled?:
      | ((value: T[]) => TResult1 | PromiseLike<TResult1>)
      | undefined
      | null,
    onrejected?:
      | ((reason: any) => TResult2 | PromiseLike<TResult2>)
      | undefined
      | null
  ): Promise<TResult1 | TResult2>;

  // Single result variants
  findOne(): Promise<T | null>;
  first(): Promise<T | null>;

  // Count
  count(): Promise<number>;
  countDocuments(): Promise<number>;
}
