// Core Types & Interfaces
export * from "./core/types";
export * from "./core/interfaces";
export * from "./core/interfaces-extended";
export * from "./core/universal-model";

// Adapters
export * from "./adapters/mongoose-adapter";
export * from "./adapters/prisma-adapter";
export * from "./adapters/typeorm-adapter";
export * from "./adapters/drizzle-adapter";

// Advanced Drizzle Adapter (Hiper-Personalizado)
export * from "./adapters/drizzle-adapter-advanced";

// Native Utilities (Zero Dependencies)
export * as utils from "./utils";
