# @purecore/native-utils

Utilitários nativos sem dependências externas para substituir lodash, uuid, deepmerge e outras bibliotecas comuns.

## Filosofia

**Zero Dependencies** - Todas as funcionalidades são implementadas nativamente usando APIs modernas do JavaScript/Node.js.

## Funcionalidades

### UUID Generator

```typescript
import { generateUUID } from "@purecore/one-model-4-all";

const id = utils.generateUUID(); // "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d"
```

### Deep Clone

```typescript
const original = { a: { b: { c: 1 } }, d: [1, 2, 3] };
const cloned = utils.deepClone(original);
```

### Deep Merge

```typescript
const target = { a: 1, b: { c: 2 } };
const source = { b: { d: 3 }, e: 4 };
const merged = utils.deepMerge(target, source);
// { a: 1, b: { c: 2, d: 3 }, e: 4 }
```

### Omit / Pick

```typescript
const obj = { a: 1, b: 2, c: 3 };
const picked = utils.pick(obj, ["a", "b"]); // { a: 1, b: 2 }
const omitted = utils.omit(obj, ["c"]); // { a: 1, b: 2 }
```

### Get / Set Nested

```typescript
const obj = { a: { b: { c: 1 } } };
utils.get(obj, "a.b.c"); // 1
utils.set(obj, "a.b.d", 2); // { a: { b: { c: 1, d: 2 } } }
```

### Debounce / Throttle

```typescript
const debouncedFn = utils.debounce(myFn, 300);
const throttledFn = utils.throttle(myFn, 1000);
```

### Retry with Backoff

```typescript
const result = await utils.retry(() => fetch("/api/data"), {
  maxAttempts: 3,
  delay: 1000,
  backoff: 2,
});
```

### Batch Processing

```typescript
const results = await utils.batchProcess(
  items,
  async (batch) => processBatch(batch),
  100 // batch size
);
```

### Parallel Processing

```typescript
const results = await utils.parallelProcess(
  items,
  async (item) => processItem(item),
  5 // concurrency limit
);
```

### SHA-256 Hash

```typescript
const hash = await utils.sha256("my secret data");
```

### Validators

```typescript
utils.validators.isEmail("test@example.com"); // true
utils.validators.isURL("https://example.com"); // true
utils.validators.isUUID("a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d"); // true
utils.validators.minLength(5)("hello"); // true
utils.validators.inRange(1, 10)(5); // true
```

### Case Converters

```typescript
utils.camelCase("hello_world"); // 'helloWorld'
utils.snakeCase("helloWorld"); // 'hello_world'
utils.kebabCase("helloWorld"); // 'hello-world'
utils.pascalCase("hello_world"); // 'HelloWorld'
```

### Prisma Schema Generator

Converte arquivos `.prisma` em JSON Schema padrão.

```typescript
import { prismaSchemaGenerator } from "@purecore/one-model-4-all";

const jsonSchema = prismaSchemaGenerator.prismaToJSONSchema(
  myPrismaSchemaContent,
  {
    title: "User Schema",
    openApiCompatible: true,
  }
);
```

## Comparação com Libs Externas

| Funcionalidade | Lib Externa              | Nossa Implementação       |
| -------------- | ------------------------ | ------------------------- |
| UUID           | uuid (~32KB)             | `generateUUID()` (~0.5KB) |
| Deep Clone     | lodash.clonedeep (~15KB) | `deepClone()` (~0.3KB)    |
| Deep Merge     | deepmerge (~5KB)         | `deepMerge()` (~0.2KB)    |
| Get/Set        | lodash.get/set (~10KB)   | `get()`/`set()` (~0.2KB)  |
| Debounce       | lodash.debounce (~5KB)   | `debounce()` (~0.1KB)     |
| SHA-256        | crypto-js (~100KB)       | `sha256()` (~0.3KB)       |

**Total economizado: ~170KB de dependências**

## Requisitos

- Node.js >= 18 (para `crypto.randomUUID` e `structuredClone`)
- Browser moderno (para Web Crypto API)

## Como foi implementado

1. **UUID**: Usa `crypto.randomUUID()` nativo ou fallback com `Math.random()`
2. **Deep Clone**: Usa `structuredClone()` nativo ou recursão manual
3. **Deep Merge**: Recursão simples com verificação de tipo
4. **Hash**: Usa Web Crypto API (`crypto.subtle.digest`)
5. **Validators**: RegEx e APIs nativas do JS

## Links

- [Changelog](../../CHANGELOG.md)
- [Documentação Principal](../../readme.md)
