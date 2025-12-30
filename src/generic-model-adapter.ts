/**
 * ------------------------------------------------------------------
 * 1. SISTEMA DE TIPAGEM NOMINAL (SEMANTIC NOMINAL TYPING)
 * ------------------------------------------------------------------
 * O TypeScript é estrutural por padrão. Para simular tipagem nominal
 * (onde Id<User> != Id<Post>), usamos "Branding".
 */

declare const __brand: unique symbol;
declare const __entity: unique symbol;

// Utilitário para criar tipos opacos (Branded Types)
export type Brand<T, Label extends string> = T & { readonly [__brand]: Label };

// O tipo ID genérico que carrega a semântica da Entidade
export type EntityId<Entity, BaseType extends string | number = string> = Brand<
  BaseType,
  "EntityId"
> & { readonly [__entity]?: Entity };

/**
 * ------------------------------------------------------------------
 * 2. DEFINIÇÃO DA INTERFACE GENÉRICA (MONGOOSE / MONGODB STYLE)
 * ------------------------------------------------------------------
 */

// Interface base que toda entidade deve ter
export interface BaseEntity<T = any> {
  id: EntityId<T, any>;
  createdAt: Date;
  updatedAt: Date;
}

// Utilitário para remover campos gerados automaticamente na criação
export type CreateInput<T> = Omit<T, "id" | "createdAt" | "updatedAt">;
// Utilitário para atualizações parciais
export type UpdateInput<T> = Partial<Omit<T, "id" | "createdAt" | "updatedAt">>;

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
  findById(id: T["id"]): Promise<T | null>;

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
  updateOne(id: T["id"], data: UpdateInput<T>): Promise<T | null>;

  /**
   * Remove um registro pelo ID.
   * Retorna true se deletou, false se não encontrou.
   */
  remove(id: T["id"]): Promise<boolean>;
}

/**
 * ------------------------------------------------------------------
 * 3. EXEMPLO DE ENTIDADE (DOMAIN LAYER)
 * ------------------------------------------------------------------
 */

// Definindo o ID específico do Usuário (Tipagem Nominal)
type UserId = EntityId<User, string>; // Usa string (UUID)

export interface User extends BaseEntity<User> {
  id: UserId;
  email: string;
  name: string;
  role: "ADMIN" | "USER";
}

/**
 * ------------------------------------------------------------------
 * 4. IMPLEMENTAÇÃO COM PRISMA ORM
 * ------------------------------------------------------------------
 */

// Mock dos tipos do Prisma Client para o exemplo compilar sem a lib
type PrismaClientMock = {
  user: {
    create: (args: any) => Promise<any>;
    findUnique: (args: any) => Promise<any>;
    findFirst: (args: any) => Promise<any>;
    findMany: (args: any) => Promise<any[]>;
    update: (args: any) => Promise<any>;
    delete: (args: any) => Promise<any>;
  };
};

export class PrismaUserModel implements IModel<User> {
  constructor(private prisma: PrismaClientMock) {}

  async create(data: CreateInput<User>): Promise<User> {
    const created = await this.prisma.user.create({
      data: data,
    });
    return this.mapToDomain(created);
  }

  async findById(id: User["id"]): Promise<User | null> {
    const found = await this.prisma.user.findUnique({
      where: { id: id as string }, // Cast necessário para remover o brand ao enviar pro DB
    });
    return found ? this.mapToDomain(found) : null;
  }

  async findOne(filter: Partial<User>): Promise<User | null> {
    const found = await this.prisma.user.findFirst({
      where: filter,
    });
    return found ? this.mapToDomain(found) : null;
  }

  async find(filter?: Partial<User>): Promise<User[]> {
    const users = await this.prisma.user.findMany({
      where: filter,
    });
    return users.map(this.mapToDomain);
  }

  async updateOne(
    id: User["id"],
    data: UpdateInput<User>
  ): Promise<User | null> {
    try {
      const updated = await this.prisma.user.update({
        where: { id: id as string },
        data: data,
      });
      return this.mapToDomain(updated);
    } catch (error) {
      return null;
    }
  }

  async remove(id: User["id"]): Promise<boolean> {
    try {
      await this.prisma.user.delete({
        where: { id: id as string },
      });
      return true;
    } catch {
      return false;
    }
  }

  // Mapper privado para garantir a segurança da tipagem nominal ao sair do banco
  private mapToDomain(raw: any): User {
    return {
      ...raw,
      id: raw.id as User["id"], // Branding aplicado aqui
    };
  }
}

/**
 * ------------------------------------------------------------------
 * 5. IMPLEMENTAÇÃO COM DRIZZLE ORM
 * ------------------------------------------------------------------
 */

// Mock dos tipos do Drizzle
type DrizzleDbMock = any;
const usersTableMock = {} as any; // Tabela do schema definition
const eq = (a: any, b: any) => ({} as any); // Operador

export class DrizzleUserModel implements IModel<User> {
  constructor(private db: DrizzleDbMock) {}

  async create(data: CreateInput<User>): Promise<User> {
    // Drizzle insert retorna array, pegamos o primeiro
    const [inserted] = await this.db
      .insert(usersTableMock)
      .values(data)
      .returning();
    return this.mapToDomain(inserted);
  }

  async findById(id: User["id"]): Promise<User | null> {
    const [found] = await this.db
      .select()
      .from(usersTableMock)
      .where(eq(usersTableMock.id, id as string));

    return found ? this.mapToDomain(found) : null;
  }

  async findOne(filter: Partial<User>): Promise<User | null> {
    // Nota: Drizzle precisa de construção dinâmica de queries para filtros genéricos
    // Simplificado aqui para fins de demonstração
    const query = this.db.select().from(usersTableMock);

    // Lógica fictícia de aplicar filtros where
    // Object.entries(filter).forEach(([k, v]) => query.where(eq(usersTableMock[k], v)))

    const [found] = await query;
    return found ? this.mapToDomain(found) : null;
  }

  async find(filter?: Partial<User>): Promise<User[]> {
    const result = await this.db.select().from(usersTableMock);
    return result.map((r: any) => this.mapToDomain(r));
  }

  async updateOne(
    id: User["id"],
    data: UpdateInput<User>
  ): Promise<User | null> {
    const [updated] = await this.db
      .update(usersTableMock)
      .set(data)
      .where(eq(usersTableMock.id, id as string))
      .returning();

    return updated ? this.mapToDomain(updated) : null;
  }

  async remove(id: User["id"]): Promise<boolean> {
    const [deleted] = await this.db
      .delete(usersTableMock)
      .where(eq(usersTableMock.id, id as string))
      .returning({ id: usersTableMock.id });

    return !!deleted;
  }

  private mapToDomain(raw: any): User {
    return { ...raw, id: raw.id as User["id"] };
  }
}

/**
 * ------------------------------------------------------------------
 * 6. IMPLEMENTAÇÃO COM TYPEORM
 * ------------------------------------------------------------------
 */

// Mock TypeORM Repository
interface TypeOrmRepoMock {
  save(entity: any): Promise<any>;
  findOneBy(where: any): Promise<any>;
  findBy(where: any): Promise<any[]>;
  delete(id: any): Promise<{ affected?: number }>;
}

export class TypeOrmUserModel implements IModel<User> {
  constructor(private repo: TypeOrmRepoMock) {}

  async create(data: CreateInput<User>): Promise<User> {
    // TypeORM create cria a instância, save persiste
    const saved = await this.repo.save(data);
    return this.mapToDomain(saved);
  }

  async findById(id: User["id"]): Promise<User | null> {
    const found = await this.repo.findOneBy({ id: id as string });
    return found ? this.mapToDomain(found) : null;
  }

  async findOne(filter: Partial<User>): Promise<User | null> {
    const found = await this.repo.findOneBy(filter);
    return found ? this.mapToDomain(found) : null;
  }

  async find(filter?: Partial<User>): Promise<User[]> {
    const found = await this.repo.findBy(filter || {});
    return found.map((f: any) => this.mapToDomain(f));
  }

  async updateOne(
    id: User["id"],
    data: UpdateInput<User>
  ): Promise<User | null> {
    // TypeORM update é complexo para retornar o objeto atualizado numa query só
    // Abordagem segura: carregar, mergear e salvar
    const existing = await this.repo.findOneBy({ id: id as string });
    if (!existing) return null;

    const merged = { ...existing, ...data };
    const saved = await this.repo.save(merged);
    return this.mapToDomain(saved);
  }

  async remove(id: User["id"]): Promise<boolean> {
    const result = await this.repo.delete(id as string);
    return (result.affected ?? 0) > 0;
  }

  private mapToDomain(raw: any): User {
    return { ...raw, id: raw.id as User["id"] };
  }
}

/**
 * ------------------------------------------------------------------
 * 7. TESTE DE USO (DEMONSTRAÇÃO DE SEGURANÇA DE TIPOS)
 * ------------------------------------------------------------------
 */

async function main() {
  // Simulando injeção de dependência
  const userModel: IModel<User> = new PrismaUserModel({} as any);

  // 1. Criar
  const newUser = await userModel.create({
    name: "João da Silva",
    email: "joao@email.com",
    role: "USER",
  });

  // 2. O ID retornado é tipado nominalmente como UserId
  const myId: UserId = newUser.id;

  // 3. Tentar passar uma string pura dá erro de compilação (simulado abaixo)
  // userModel.findById('123'); // ERRO: Argument of type 'string' is not assignable to type 'UserId'

  // 4. Passar o ID correto funciona
  const user = await userModel.findById(myId);

  // 5. Exemplo de outro tipo nominal para provar a segurança
  type ProductId = EntityId<{ name: string }, string>;
  const pid = "123" as unknown as ProductId;

  // userModel.findById(pid); // ERRO: Type 'ProductId' is not assignable to type 'UserId'.
}
