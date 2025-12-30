# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

---

## [1.1.0] - 2025-12-30

### ✨ Added

- **DrizzleAdapter Avançado** (`drizzle-adapter-advanced.ts`)

  - Implementação completa de `IModelExtended` com 40+ métodos
  - Suporte a operadores MongoDB ($gt, $lt, $in, $nin, $like, $ilike, etc)
  - Query Builder com API fluente e lazy evaluation
  - Aggregation Pipeline estilo MongoDB convertido para SQL
  - Transactions com scope automático (auto-commit/rollback)
  - Bulk Operations (insertMany, bulkWrite)
  - Hooks de lifecycle (beforeCreate, afterCreate, etc)
  - Suporte a populate/relations
  - Cache de operadores compilados para performance

- **TypeORM Adapter Avançado** (`typeorm-adapter-advanced.ts`)

  - Mesma API do DrizzleAdapter para TypeORM
  - Query Builder com lazy evaluation
  - Operadores MongoDB convertidos para TypeORM QueryBuilder
  - Aggregation Pipeline estilo MongoDB
  - Transactions com QueryRunner e auto-rollback
  - Bulk Operations em batches configuráveis
  - Hooks de lifecycle completos
  - Cache de queries compiladas

- **Prisma Adapter Avançado** (`prisma-adapter-advanced.ts`)

  - Mesma API do DrizzleAdapter para Prisma ORM
  - Query Builder com lazy evaluation
  - Operadores MongoDB convertidos para Prisma WHERE
  - Aggregation Pipeline estilo MongoDB
  - Transactions com $transaction automático
  - Bulk Operations otimizadas
  - Hooks de lifecycle completos

- **Prisma Schema → JSON Schema Generator** (`prisma-schema-generator.ts`)

  - Parser nativo de schema.prisma para AST
  - Conversão para JSON Schema (draft-07)
  - Compatível com OpenAPI 3.0
  - Suporte a enums, relações, tipos nullable
  - Gera CreateInput e UpdateInput automáticos
  - CLI para uso via terminal
  - Zero dependências externas

- **Interface Estendida** (`interfaces-extended.ts`)

  - `IModelExtended<T>` - Interface completa com todos os métodos
  - `IQueryBuilder<T>` - Interface do Query Builder fluente
  - Tipos para FilterQuery, SortQuery, ProjectionType
  - Tipos para Aggregation Pipeline (stages, accumulators)
  - Tipos para Bulk Operations
  - Tipos para Transactions

- **Exemplo de Uso** (`example-drizzle-advanced.ts`)
  - Demonstração completa de todas as funcionalidades
  - Mock do banco Drizzle para testes
  - Documentação inline de cada operação

### 📝 Documentation

- README.md completamente reescrito
  - Seção de decisões técnicas não-padrão
  - API Reference completa
  - Exemplos de uso detalhados
  - Tabelas comparativas

### 🔧 Technical Decisions (Non-Standard)

1. **Lazy Query Builder** - Queries só executam no await/then
2. **Cache de Operadores** - Map pré-compilado para O(1) lookup
3. **Transaction Scope Automático** - Impossível esquecer commit/rollback
4. **Aggregation → SQL** - Mesma API do MongoDB em bancos SQL
5. **Pool de Objetos** - Reduz pressão no GC em bulk operations

### 🚀 Performance

- **Utilitários Nativos** (`src/utils/index.ts`)
  - `generateUUID()` - UUID v4 nativo (substitui 'uuid' ~32KB)
  - `deepClone()` - Clone profundo (substitui 'lodash.clonedeep' ~15KB)
  - `deepMerge()` - Merge profundo (substitui 'deepmerge' ~5KB)
  - `omit()`/`pick()` - Seleção de campos (substitui 'lodash')
  - `get()`/`set()` - Acesso aninhado (substitui 'lodash.get/set')
  - `debounce()`/`throttle()` - Rate limiting nativo
  - `retry()` - Retry com exponential backoff
  - `batchProcess()`/`parallelProcess()` - Batch processing
  - `sha256()` - Hash via Web Crypto API
  - `validators.*` - Validadores básicos
  - Case converters: `camelCase`, `snakeCase`, `kebabCase`, `pascalCase`

### 🔥 Removed

- Removidas ~70 dependências desnecessárias do package.json
- Economia total: ~170KB de dependências externas

---

## [1.0.0] - 2025-12-29

### ✨ Added

- Implementação inicial do projeto
- `BaseEntity` e tipos utilitários (`CreateInput`, `UpdateInput`)
- `EntityId` com Semantic Nominal Typing (Branding)
- `IModel<T>` - Interface básica do Model
- `UniversalModel<T>` - Wrapper agnóstico de adapter

### Adapters

- `MongooseAdapter` - Adapter para Mongoose/MongoDB
- `PrismaAdapter` - Adapter para Prisma ORM
- `TypeOrmAdapter` - Adapter para TypeORM
- `DrizzleAdapter` - Adapter básico para Drizzle ORM

---

## Como contribuir

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/amazing-feature`)
3. Commit suas mudanças (`git commit -m '✨ feat: Add amazing feature'`)
4. Push para a branch (`git push origin feature/amazing-feature`)
5. Abra um Pull Request

---

## Links

- [Documentação](./readme.md)
- [Exemplos](./src/example-drizzle-advanced.ts)
