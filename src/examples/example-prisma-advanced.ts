// @ts-nocheck
/**
 * Exemplo de uso do PrismaAdapterAdvanced e PrismaSchemaGenerator
 */
import { createPrismaAdapter } from "../adapters/prisma-adapter-advanced";
import { prismaSchemaGenerator } from "../utils/prisma-schema-generator";

// 1. Definição de uma Entidade (Zod, Interface ou Type)
interface User {
  id: string;
  email: string;
  name?: string;
  role: "ADMIN" | "USER";
  createdAt: Date;
  updatedAt: Date;
}

// 2. Mock do Prisma Delegate
const prismaUserDelegateMock = {
  findMany: async (args) => {
    console.log("Prisma findMany chamado com:", JSON.stringify(args, null, 2));
    return [
      {
        id: "1",
        email: "alice@example.com",
        name: "Alice",
        role: "ADMIN",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
  },
  create: async (args) => {
    console.log("Prisma create chamado com:", JSON.stringify(args, null, 2));
    return { ...args.data, id: "2" };
  },
  count: async (args) => 1,
  // ... outros métodos mockados conforme necessário
};

async function runExample() {
  console.log("🚀 Iniciando Exemplo Prisma Advanced\n");

  // 3. Instanciando o Adapter
  const UserModel = createPrismaAdapter<User>({
    delegate: prismaUserDelegateMock,
    modelName: "User",
  });

  // 4. Testando Queries Estilo Mongoose
  console.log("--- Testando Find com Operadores MongoDB ---");
  const users = await UserModel.find({
    email: { $like: "%example.com" },
    role: "ADMIN",
  });
  console.log("Resultado:", users.length, "usuário(s) encontrado(s)\n");

  // 5. Testando Query Builder Fluente
  console.log("--- Testando Query Builder Fluente ---");
  const query = UserModel.query()
    .where({ role: "USER" })
    .limit(5)
    .sort({ createdAt: -1 })
    .select("id email");

  const queryResults = await query.exec();
  console.log("Resultados do Query Builder obtidos.\n");

  // 6. Testando Gerador de Schema
  console.log("--- Testando Prisma Schema -> JSON Schema ---");
  const prismaSchema = `
    datasource db {
      provider = "postgresql"
      url      = env("DATABASE_URL")
    }

    /// Modelo de Usuário do Sistema
    model User {
      id        String   @id @default(uuid())
      email     String   @unique
      name      String?
      role      Role     @default(USER)
      posts     Post[]
      createdAt DateTime @default(now())
      updatedAt DateTime @updatedAt
    }

    model Post {
      id        Int      @id @default(autoincrement())
      title     String
      content   String?
      author    User     @relation(fields: [authorId], references: [id])
      authorId  String
    }

    enum Role {
      USER
      ADMIN
    }
  `;

  const jsonSchema = prismaSchemaGenerator.prismaToJSONSchema(prismaSchema, {
    title: "Minha API de Usuários",
    openApiCompatible: true,
  });

  console.log("JSON Schema gerado com sucesso!");
  console.log(
    "Modelos detectados:",
    Object.keys(jsonSchema.definitions || {}).filter(
      (k) => !k.includes("Input")
    )
  );
  console.log(
    "Inputs Detectados:",
    Object.keys(jsonSchema.definitions || {}).filter((k) => k.includes("Input"))
  );

  console.log("\n✅ Exemplo finalizado com sucesso!");
}

runExample().catch(console.error);
