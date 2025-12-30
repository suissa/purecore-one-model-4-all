// Core Types & Interfaces
export * from "./core/types";
export * from "./core/interfaces";
export * from "./core/interfaces-extended";
export * from "./core/universal-model";

// Basic Adapters
export * from "./adapters/mongoose-adapter";
export * from "./adapters/prisma-adapter";
export * from "./adapters/typeorm-adapter";
export * from "./adapters/drizzle-adapter";

// Advanced Adapters (Hiper-Personalizados)
export * from "./adapters/drizzle-adapter-advanced";
export * from "./adapters/typeorm-adapter-advanced";
export * from "./adapters/prisma-adapter-advanced";

// Native Utilities (Zero Dependencies)
export * as utils from "./utils";

// Prisma Schema → JSON Schema Generator
export * as prismaSchemaGenerator from "./utils/prisma-schema-generator";
