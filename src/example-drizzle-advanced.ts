// @ts-nocheck
/**
 * @purecore/one-model-4-all - Exemplo de Uso do DrizzleAdapter Avançado
 *
 * Este arquivo demonstra como usar o adapter Drizzle com nomenclatura MongoDB/Mongoose
 */

import {
  createDrizzleAdapter,
  DrizzleAdapterAdvanced,
  FilterQuery,
  QueryOptions,
} from "./adapters/drizzle-adapter-advanced";
import { BaseEntity, EntityId, CreateInput, toEntityId } from "./core/types";

// ============================================================================
// 1. DEFININDO A ENTIDADE
// ============================================================================

/** ID tipado para User (Semantic Nominal Typing) */
export type UserId = EntityId<User, string>;

/** Entidade User seguindo o padrão BaseEntity */
export interface User extends BaseEntity<User> {
  id: UserId;
  name: string;
  email: string;
  age: number;
  status: "active" | "inactive" | "pending";
  role: "admin" | "user" | "guest";
  tags: string[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// 2. MOCK DO SCHEMA DRIZZLE
// ============================================================================

/**
 * Este seria seu schema Drizzle real.
 * Exemplo com PostgreSQL:
 *
 * ```ts
 * import { pgTable, text, integer, timestamp, jsonb } from 'drizzle-orm/pg-core';
 *
 * export const users = pgTable('users', {
 *   id: text('id').primaryKey(),
 *   name: text('name').notNull(),
 *   email: text('email').notNull().unique(),
 *   age: integer('age'),
 *   status: text('status').default('pending'),
 *   role: text('role').default('user'),
 *   tags: jsonb('tags').default([]),
 *   metadata: jsonb('metadata'),
 *   createdAt: timestamp('created_at').defaultNow(),
 *   updatedAt: timestamp('updated_at').defaultNow(),
 * });
 * ```
 */
const mockUsersTable = {
  id: { name: "id", dataType: "text", primary: true },
  name: { name: "name", dataType: "text", notNull: true },
  email: { name: "email", dataType: "text", notNull: true },
  age: { name: "age", dataType: "integer" },
  status: { name: "status", dataType: "text" },
  role: { name: "role", dataType: "text" },
  tags: { name: "tags", dataType: "jsonb" },
  metadata: { name: "metadata", dataType: "jsonb" },
  createdAt: { name: "created_at", dataType: "timestamp" },
  updatedAt: { name: "updated_at", dataType: "timestamp" },
};

// ============================================================================
// 3. MOCK DOS OPERADORES DRIZZLE
// ============================================================================

/**
 * Em produção, você importaria diretamente do drizzle-orm:
 *
 * ```ts
 * import {
 *   eq, ne, gt, gte, lt, lte,
 *   inArray, notInArray,
 *   like, ilike, between,
 *   isNull, isNotNull,
 *   and, or, not,
 *   sql, asc, desc,
 *   count, sum, avg, min, max
 * } from 'drizzle-orm';
 * ```
 */
const mockOperators = {
  eq: (col: any, val: any) => ({ type: "eq", col, val }),
  ne: (col: any, val: any) => ({ type: "ne", col, val }),
  gt: (col: any, val: any) => ({ type: "gt", col, val }),
  gte: (col: any, val: any) => ({ type: "gte", col, val }),
  lt: (col: any, val: any) => ({ type: "lt", col, val }),
  lte: (col: any, val: any) => ({ type: "lte", col, val }),
  inArray: (col: any, vals: any[]) => ({ type: "in", col, vals }),
  notInArray: (col: any, vals: any[]) => ({ type: "notIn", col, vals }),
  like: (col: any, pattern: string) => ({ type: "like", col, pattern }),
  ilike: (col: any, pattern: string) => ({ type: "ilike", col, pattern }),
  between: (col: any, min: any, max: any) => ({
    type: "between",
    col,
    min,
    max,
  }),
  isNull: (col: any) => ({ type: "isNull", col }),
  isNotNull: (col: any) => ({ type: "isNotNull", col }),
  and: (...conditions: any[]) => ({ type: "and", conditions }),
  or: (...conditions: any[]) => ({ type: "or", conditions }),
  not: (condition: any) => ({ type: "not", condition }),
  sql: (strings: TemplateStringsArray, ...values: any[]) => ({
    type: "sql",
    strings,
    values,
  }),
  asc: (col: any) => ({ type: "asc", col }),
  desc: (col: any) => ({ type: "desc", col }),
  count: (col?: any) => ({ type: "count", col }),
  sum: (col: any) => ({ type: "sum", col }),
  avg: (col: any) => ({ type: "avg", col }),
  min: (col: any) => ({ type: "min", col }),
  max: (col: any) => ({ type: "max", col }),
};

// ============================================================================
// 4. MOCK DO DRIZZLE DATABASE
// ============================================================================

/**
 * Mock do banco Drizzle para demonstração.
 * Em produção seria:
 *
 * ```ts
 * import { drizzle } from 'drizzle-orm/node-postgres';
 * import { Pool } from 'pg';
 *
 * const pool = new Pool({ connectionString: process.env.DATABASE_URL });
 * const db = drizzle(pool);
 * ```
 */
const createMockDb = () => {
  // Simula dados em memória
  const data: any[] = [];

  return {
    select: (fields?: any) => ({
      from: (table: any) => ({
        where: (condition: any) => ({
          orderBy: (...clauses: any[]) => ({
            limit: (n: number) => ({
              offset: (o: number) => Promise.resolve(data.slice(o, o + n)),
              then: (resolve: any) =>
                Promise.resolve(data.slice(0, n)).then(resolve),
            }),
            then: (resolve: any) => Promise.resolve(data).then(resolve),
          }),
          limit: (n: number) => ({
            offset: (o: number) => Promise.resolve(data.slice(o, o + n)),
            then: (resolve: any) =>
              Promise.resolve(data.slice(0, n)).then(resolve),
          }),
          then: (resolve: any) => Promise.resolve(data).then(resolve),
        }),
        orderBy: (...clauses: any[]) => ({
          limit: (n: number) => ({
            offset: (o: number) => Promise.resolve(data.slice(o, o + n)),
            then: (resolve: any) =>
              Promise.resolve(data.slice(0, n)).then(resolve),
          }),
          then: (resolve: any) => Promise.resolve(data).then(resolve),
        }),
        limit: (n: number) => ({
          offset: (o: number) => Promise.resolve(data.slice(o, o + n)),
          then: (resolve: any) =>
            Promise.resolve(data.slice(0, n)).then(resolve),
        }),
        then: (resolve: any) => Promise.resolve(data).then(resolve),
      }),
    }),
    insert: (table: any) => ({
      values: (values: any) => ({
        returning: () => {
          const newItem = {
            ...values,
            id: `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          };
          data.push(newItem);
          return Promise.resolve([newItem]);
        },
      }),
    }),
    update: (table: any) => ({
      set: (values: any) => ({
        where: (condition: any) => ({
          returning: () => {
            // Simula update
            const item = data[0];
            if (item) {
              Object.assign(item, values);
            }
            return Promise.resolve([item]);
          },
        }),
      }),
    }),
    delete: (table: any) => ({
      where: (condition: any) => ({
        returning: (fields: any) => {
          const item = data.shift();
          return Promise.resolve(item ? [{ id: item.id }] : []);
        },
      }),
    }),
    transaction: async <T>(fn: (tx: any) => Promise<T>): Promise<T> => {
      // Simula transaction
      return fn({
        select: () => ({}),
        insert: () => ({}),
        update: () => ({}),
        delete: () => ({}),
        execute: async () => ({}),
      });
    },
    execute: async (query: any) => {
      return [];
    },
  };
};

// ============================================================================
// 5. CRIANDO O ADAPTER
// ============================================================================

const mockDb = createMockDb();

/**
 * Cria o adapter com todas as configurações
 */
const UserModel = createDrizzleAdapter<User>({
  db: mockDb,
  table: mockUsersTable as any,
  tableName: "users",
  operators: mockOperators as any,

  // Configurações de performance
  performance: {
    queryCache: true,
    queryCacheSize: 100,
    objectPooling: true,
    defaultBatchSize: 50,
    defaultTimeout: 30000,
  },

  // Hooks de lifecycle
  hooks: {
    beforeCreate: async (data) => {
      console.log("📝 beforeCreate:", data);
      return data;
    },
    afterCreate: async (doc) => {
      console.log("✅ afterCreate:", doc.id);
    },
    beforeUpdate: async (id, data) => {
      console.log("📝 beforeUpdate:", id, data);
      return data;
    },
    afterUpdate: async (doc) => {
      console.log("✅ afterUpdate:", doc.id);
    },
    beforeDelete: async (id) => {
      console.log("🗑️ beforeDelete:", id);
      return true; // Permite delete
    },
    afterDelete: async (id) => {
      console.log("✅ afterDelete:", id);
    },
  },
});

// ============================================================================
// 6. EXEMPLOS DE USO (Nomenclatura Mongoose)
// ============================================================================

async function demonstrateUsage() {
  console.log("🚀 Demonstração do DrizzleAdapter Avançado\n");
  console.log("=".repeat(60) + "\n");

  // --------------------------------------------------
  // CREATE
  // --------------------------------------------------
  console.log("📌 CREATE - Criar usuário");

  const newUser = await UserModel.create({
    name: "João Silva",
    email: "joao@example.com",
    age: 28,
    status: "active",
    role: "user",
    tags: ["developer", "typescript"],
  });
  console.log("Usuário criado:", newUser);
  console.log();

  // --------------------------------------------------
  // INSERT MANY
  // --------------------------------------------------
  console.log("📌 INSERT MANY - Criar múltiplos usuários");

  const manyUsers = await UserModel.insertMany([
    {
      name: "Maria Santos",
      email: "maria@example.com",
      age: 32,
      status: "active",
      role: "admin",
      tags: ["backend"],
    },
    {
      name: "Pedro Costa",
      email: "pedro@example.com",
      age: 25,
      status: "pending",
      role: "user",
      tags: ["frontend"],
    },
    {
      name: "Ana Lima",
      email: "ana@example.com",
      age: 29,
      status: "inactive",
      role: "guest",
      tags: [],
    },
  ]);
  console.log(`${manyUsers.length} usuários criados`);
  console.log();

  // --------------------------------------------------
  // FIND BY ID
  // --------------------------------------------------
  console.log("📌 FIND BY ID");

  const foundById = await UserModel.findById(newUser.id);
  console.log("Usuário encontrado:", foundById?.name);
  console.log();

  // --------------------------------------------------
  // FIND ONE com filtro
  // --------------------------------------------------
  console.log("📌 FIND ONE - Buscar por email");

  const foundByEmail = await UserModel.findOne({ email: "maria@example.com" });
  console.log("Encontrado por email:", foundByEmail?.name);
  console.log();

  // --------------------------------------------------
  // FIND com operadores MongoDB
  // --------------------------------------------------
  console.log("📌 FIND com operadores estilo MongoDB");

  // Buscar usuários com idade > 25
  const olderUsers = await UserModel.find({
    age: { $gt: 25 },
  });
  console.log(`Usuários com idade > 25: ${olderUsers.length}`);

  // Buscar usuários com status in ['active', 'pending']
  const activeOrPending = await UserModel.find({
    status: { $in: ["active", "pending"] },
  });
  console.log(`Usuários ativos ou pendentes: ${activeOrPending.length}`);

  // Buscar com $and e $or
  const complexFilter = await UserModel.find({
    $and: [
      { status: "active" },
      { $or: [{ role: "admin" }, { age: { $gte: 30 } }] },
    ],
  });
  console.log(`Usuários da query complexa: ${complexFilter.length}`);
  console.log();

  // --------------------------------------------------
  // QUERY BUILDER (Fluent API)
  // --------------------------------------------------
  console.log("📌 QUERY BUILDER - API Fluente");

  const queryResult = await UserModel.query()
    .where({ status: "active" })
    .gt("age", 25)
    .sort({ age: -1 })
    .limit(10)
    .select("name email age")
    .lean();

  console.log(`Query builder retornou: ${queryResult.length} resultados`);
  console.log();

  // --------------------------------------------------
  // UPDATE BY ID
  // --------------------------------------------------
  console.log("📌 UPDATE BY ID");

  const updatedUser = await UserModel.updateById(newUser.id, {
    name: "João Silva Atualizado",
    age: 29,
  });
  console.log("Usuário atualizado:", updatedUser?.name);
  console.log();

  // --------------------------------------------------
  // FIND ONE AND UPDATE
  // --------------------------------------------------
  console.log("📌 FIND ONE AND UPDATE");

  const findAndUpdate = await UserModel.findOneAndUpdate(
    { email: "maria@example.com" },
    { status: "inactive" },
    { returnDocument: "after" }
  );
  console.log("Find and update:", findAndUpdate?.status);
  console.log();

  // --------------------------------------------------
  // UPDATE MANY
  // --------------------------------------------------
  console.log("📌 UPDATE MANY");

  const updateManyResult = await UserModel.updateMany(
    { status: "pending" },
    { status: "active" }
  );
  console.log(
    `Update many: matched=${updateManyResult.matchedCount}, modified=${updateManyResult.modifiedCount}`
  );
  console.log();

  // --------------------------------------------------
  // COUNT DOCUMENTS
  // --------------------------------------------------
  console.log("📌 COUNT DOCUMENTS");

  const totalUsers = await UserModel.countDocuments();
  console.log(`Total de usuários: ${totalUsers}`);

  const activeCount = await UserModel.countDocuments({ status: "active" });
  console.log(`Usuários ativos: ${activeCount}`);
  console.log();

  // --------------------------------------------------
  // EXISTS
  // --------------------------------------------------
  console.log("📌 EXISTS");

  const emailExists = await UserModel.exists({ email: "joao@example.com" });
  console.log(`Email existe: ${emailExists}`);
  console.log();

  // --------------------------------------------------
  // DISTINCT
  // --------------------------------------------------
  console.log("📌 DISTINCT");

  const distinctStatuses = await UserModel.distinct("status");
  console.log("Status distintos:", distinctStatuses);
  console.log();

  // --------------------------------------------------
  // AGGREGATION PIPELINE
  // --------------------------------------------------
  console.log("📌 AGGREGATION PIPELINE");

  const aggregationResult = await UserModel.aggregate([
    { $match: { status: "active" } },
    {
      $group: {
        _id: "$role",
        count: { $count: {} },
        avgAge: { $avg: "$age" },
        users: { $push: "$name" },
      },
    },
    { $sort: { count: -1 } },
  ]);
  console.log("Aggregation result:", aggregationResult);
  console.log();

  // --------------------------------------------------
  // BULK WRITE
  // --------------------------------------------------
  console.log("📌 BULK WRITE");

  const bulkResult = await UserModel.bulkWrite([
    {
      insertOne: {
        document: {
          name: "Bulk User 1",
          email: "bulk1@example.com",
          age: 20,
          status: "active",
          role: "user",
          tags: [],
        },
      },
    },
    {
      updateOne: { filter: { email: "joao@example.com" }, update: { age: 30 } },
    },
    { deleteOne: { filter: { email: "ana@example.com" } } },
  ]);
  console.log("Bulk write result:", bulkResult);
  console.log();

  // --------------------------------------------------
  // FIND OR CREATE
  // --------------------------------------------------
  console.log("📌 FIND OR CREATE");

  const { doc: foundOrCreated, created } = await UserModel.findOrCreate(
    { email: "novo@example.com" },
    {
      name: "Novo Usuário",
      email: "novo@example.com",
      age: 22,
      status: "active",
      role: "user",
      tags: [],
    }
  );
  console.log(
    `Find or create: created=${created}, name=${foundOrCreated.name}`
  );
  console.log();

  // --------------------------------------------------
  // UPSERT
  // --------------------------------------------------
  console.log("📌 UPSERT");

  const upsertedUser = await UserModel.upsert(
    { email: "upsert@example.com" },
    { name: "Upsert User", status: "active", role: "user", tags: [], age: 25 }
  );
  console.log("Upserted user:", upsertedUser.name);
  console.log();

  // --------------------------------------------------
  // TRANSACTIONS
  // --------------------------------------------------
  console.log("📌 TRANSACTIONS");

  const txResult = await UserModel.withTransaction(async (session) => {
    console.log("Inside transaction, session:", session.id);

    // Múltiplas operações na transaction
    const user1 = await UserModel.create({
      name: "TX User 1",
      email: "tx1@example.com",
      age: 30,
      status: "active",
      role: "user",
      tags: [],
    });

    const user2 = await UserModel.create({
      name: "TX User 2",
      email: "tx2@example.com",
      age: 31,
      status: "active",
      role: "user",
      tags: [],
    });

    return { user1, user2 };
  });
  console.log("Transaction result:", txResult);
  console.log();

  // --------------------------------------------------
  // DELETE BY ID
  // --------------------------------------------------
  console.log("📌 DELETE BY ID");

  const deleted = await UserModel.deleteById(newUser.id);
  console.log(`Usuário deletado: ${deleted}`);
  console.log();

  // --------------------------------------------------
  // DELETE MANY
  // --------------------------------------------------
  console.log("📌 DELETE MANY");

  const deleteManyResult = await UserModel.deleteMany({ status: "inactive" });
  console.log(`Delete many: ${deleteManyResult.deletedCount} deletados`);
  console.log();

  // --------------------------------------------------
  // EXPLAIN (Debug)
  // --------------------------------------------------
  console.log("📌 EXPLAIN - Debug de Query");

  const explainResult = await UserModel.query()
    .where({ status: "active" })
    .gt("age", 25)
    .sort({ createdAt: -1 })
    .limit(10)
    .explain();
  console.log("Query explain:", explainResult);
  console.log();

  console.log("=".repeat(60));
  console.log("✅ Demonstração concluída!");
}

// Executar demonstração
// demonstrateUsage().catch(console.error);

// ============================================================================
// 7. EXPORTANDO PARA USO EXTERNO
// ============================================================================

export { UserModel, demonstrateUsage };
