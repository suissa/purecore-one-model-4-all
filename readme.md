# One Model 4 All


Este projeto é uma demonstração de arquitetura em TypeScript focada em criar uma camada de abstração agnóstica de banco de dados para suas entidades de domínio.O objetivo é permitir que o código da sua aplicação (Use Cases, Services, Controllers) interaja com os dados usando uma API familiar (inspirada no Mongoose/MongoDB), mas mantendo a liberdade de trocar o ORM ou banco de dados subjacente (Prisma, Drizzle, TypeORM, etc.) sem refatorar a lógica de negócios.

## Principais Conceitos

### Semantic Nominal Typing (Branding)

O TypeScript usa um sistema de tipos estrutural (se tem a forma de um pato, é um pato). No entanto, para IDs de banco de dados, isso pode ser perigoso (confundir um UserId com um ProductId pois ambos são strings).

Utilizamos uma técnica chamada Branding para criar tipos nominais:

```ts
export type UserId = EntityId<User, string>;
export type ProductId = EntityId<Product, string>;
// UserId !== ProductId (Erro de compilação se tentar misturar)
```

### Interface Genérica (IModel)

Definimos um contrato padrão que qualquer adaptador de banco de dados deve cumprir. A nomenclatura é fortemente inspirada no Mongoose pela sua simplicidade e legibilidade.

```ts
interface IModel<T> {
  create(data: CreateInput<T>): Promise<T>;
  findById(id: T['id']): Promise<T | null>;
  find(filter?: Partial<T>): Promise<T[]>;
  updateOne(id: T['id'], data: UpdateInput<T>): Promise<T | null>;
  remove(id: T['id']): Promise<boolean>;
}
```

### Padrão Adapter

O projeto demonstra como implementar essa interface usando três dos ORMs mais populares do ecossistema Node.js:

```ts
// Prisma ORM: Mapeia findUnique, delete, etc.
// Drizzle ORM: Constrói queries SQL type-safe.
// TypeORM: Utiliza o padrão Repository.
```

### Por que usar isso?

- Desacoplamento: Seu domínio não conhece o banco de dados.
- Segurança de Tipos: Erros de ID trocado são pegos em tempo de compilação.
- Flexibilidade: Mude de TypeORM para Drizzle em dias, não meses, apenas trocando a implementação da classe Model.
- Testabilidade: É trivial criar um InMemoryUserModel para testes unitários que implementa a mesma interface IModel<User>.

### Como usar

Copie o arquivo generic-model-adapter.ts para o seu projeto e comece a definir suas entidades estendendo BaseEntity.