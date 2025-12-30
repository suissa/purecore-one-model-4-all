/**
 * @purecore/one-model-4-all - Native Utilities
 *
 * Implementações nativas de utilidades comuns para evitar dependências externas.
 *
 * Princípio: Zero dependências externas para funcionalidades básicas.
 */

// ============================================================================
// UUID GENERATOR (Nativo)
// ============================================================================

/**
 * Gera UUID v4 de forma nativa (sem crypto em alguns ambientes)
 *
 * TÉCNICA: Usa crypto.randomUUID quando disponível, fallback para Math.random
 * GANHO: Não precisa de lib externa como 'uuid'
 */
export function generateUUID(): string {
  // Tenta usar crypto nativo (Node.js >= 14.17 ou browser moderno)
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  // Fallback usando Math.random (menos seguro, mas funcional)
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ============================================================================
// DEEP CLONE (Nativo)
// ============================================================================

/**
 * Deep clone nativo sem lodash
 *
 * TÉCNICA: structuredClone quando disponível, fallback recursivo
 * GANHO: Não precisa de 'lodash.clonedeep'
 */
export function deepClone<T>(obj: T): T {
  // structuredClone é nativo no Node.js >= 17 e browsers modernos
  if (typeof structuredClone !== "undefined") {
    return structuredClone(obj);
  }

  // Fallback para JSON (funciona para objetos serializáveis)
  if (obj === null || typeof obj !== "object") {
    return obj;
  }

  // Handle Date
  if (obj instanceof Date) {
    return new Date(obj.getTime()) as unknown as T;
  }

  // Handle Array
  if (Array.isArray(obj)) {
    return obj.map((item) => deepClone(item)) as unknown as T;
  }

  // Handle Object
  const cloned: Record<string, any> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      cloned[key] = deepClone((obj as any)[key]);
    }
  }
  return cloned as T;
}

// ============================================================================
// DEEP MERGE (Nativo)
// ============================================================================

/**
 * Deep merge nativo sem lodash
 *
 * TÉCNICA: Merge recursivo de objetos
 * GANHO: Não precisa de 'deepmerge' ou 'lodash.merge'
 */
export function deepMerge<T extends Record<string, any>>(
  target: T,
  ...sources: Partial<T>[]
): T {
  if (!sources.length) return target;

  const source = sources.shift();

  if (isObject(target) && isObject(source)) {
    for (const key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        if (isObject(source[key])) {
          if (!target[key]) {
            Object.assign(target, { [key]: {} });
          }
          deepMerge(target[key], source[key] as any);
        } else {
          Object.assign(target, { [key]: source[key] });
        }
      }
    }
  }

  return deepMerge(target, ...sources);
}

function isObject(item: any): item is Record<string, any> {
  return item !== null && typeof item === "object" && !Array.isArray(item);
}

// ============================================================================
// OMIT / PICK (Nativo)
// ============================================================================

/**
 * Omit nativo sem lodash
 */
export function omit<T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Omit<T, K> {
  const result = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result;
}

/**
 * Pick nativo sem lodash
 */
export function pick<T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Pick<T, K> {
  const result: Partial<T> = {};
  for (const key of keys) {
    if (key in obj) {
      result[key] = obj[key];
    }
  }
  return result as Pick<T, K>;
}

// ============================================================================
// GET / SET NESTED (Nativo)
// ============================================================================

/**
 * Get valor aninhado por path (sem lodash.get)
 *
 * @example get({ a: { b: { c: 1 } } }, 'a.b.c') => 1
 */
export function get<T = any>(
  obj: Record<string, any>,
  path: string,
  defaultValue?: T
): T | undefined {
  const keys = path.split(".");
  let result: any = obj;

  for (const key of keys) {
    if (result === null || result === undefined) {
      return defaultValue;
    }
    result = result[key];
  }

  return result === undefined ? defaultValue : result;
}

/**
 * Set valor aninhado por path (sem lodash.set)
 *
 * @example set({}, 'a.b.c', 1) => { a: { b: { c: 1 } } }
 */
export function set<T extends Record<string, any>>(
  obj: T,
  path: string,
  value: any
): T {
  const keys = path.split(".");
  let current: any = obj;

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!(key in current) || typeof current[key] !== "object") {
      current[key] = {};
    }
    current = current[key];
  }

  current[keys[keys.length - 1]] = value;
  return obj;
}

// ============================================================================
// DEBOUNCE / THROTTLE (Nativo)
// ============================================================================

/**
 * Debounce nativo sem lodash
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return function (this: any, ...args: Parameters<T>) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      fn.apply(this, args);
    }, wait);
  };
}

/**
 * Throttle nativo sem lodash
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;

  return function (this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

// ============================================================================
// RETRY (Nativo)
// ============================================================================

/**
 * Retry com exponential backoff nativo
 *
 * @example await retry(() => fetchData(), { maxAttempts: 3, delay: 1000 })
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    maxAttempts?: number;
    delay?: number;
    backoff?: number;
    onError?: (error: Error, attempt: number) => void;
  } = {}
): Promise<T> {
  const { maxAttempts = 3, delay = 1000, backoff = 2, onError } = options;

  let lastError: Error;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (onError) {
        onError(lastError, attempt);
      }

      if (attempt < maxAttempts) {
        const waitTime = delay * Math.pow(backoff, attempt - 1);
        await sleep(waitTime);
      }
    }
  }

  throw lastError!;
}

/**
 * Sleep nativo
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ============================================================================
// BATCH PROCESSOR (Nativo)
// ============================================================================

/**
 * Processa items em batches
 *
 * TÉCNICA: Divide array em chunks e processa sequencialmente
 * GANHO: Evita sobrecarga de memória em operações bulk
 */
export async function batchProcess<T, R>(
  items: T[],
  processor: (batch: T[]) => Promise<R[]>,
  batchSize: number = 100
): Promise<R[]> {
  const results: R[] = [];

  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await processor(batch);
    results.push(...batchResults);
  }

  return results;
}

/**
 * Processa items em paralelo com limite de concorrência
 */
export async function parallelProcess<T, R>(
  items: T[],
  processor: (item: T) => Promise<R>,
  concurrency: number = 5
): Promise<R[]> {
  const results: R[] = [];
  const queue = [...items];
  const executing: Promise<void>[] = [];

  while (queue.length > 0 || executing.length > 0) {
    while (queue.length > 0 && executing.length < concurrency) {
      const item = queue.shift()!;
      const promise = processor(item).then((result) => {
        results.push(result);
      });
      executing.push(
        promise.then(() => {
          executing.splice(executing.indexOf(promise), 1);
        })
      );
    }

    if (executing.length > 0) {
      await Promise.race(executing);
    }
  }

  return results;
}

// ============================================================================
// HASH (Nativo via Web Crypto)
// ============================================================================

/**
 * Hash SHA-256 nativo (usa Web Crypto API)
 *
 * TÉCNICA: Usa crypto.subtle quando disponível
 * GANHO: Não precisa de 'crypto-js' ou similar
 */
export async function sha256(message: string): Promise<string> {
  // Browser e Node.js >= 15
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  // Node.js fallback (requer node:crypto)
  try {
    const { createHash } = await import("node:crypto");
    return createHash("sha256").update(message).digest("hex");
  } catch {
    throw new Error("SHA-256 hashing not available in this environment");
  }
}

// ============================================================================
// VALIDATION (Nativo)
// ============================================================================

/**
 * Validadores básicos nativos
 */
export const validators = {
  isEmail: (value: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  },

  isURL: (value: string): boolean => {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  },

  isUUID: (value: string): boolean => {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value
    );
  },

  isISO8601: (value: string): boolean => {
    return !isNaN(Date.parse(value));
  },

  minLength:
    (min: number) =>
    (value: string): boolean => {
      return value.length >= min;
    },

  maxLength:
    (max: number) =>
    (value: string): boolean => {
      return value.length <= max;
    },

  inRange:
    (min: number, max: number) =>
    (value: number): boolean => {
      return value >= min && value <= max;
    },

  matches:
    (pattern: RegExp) =>
    (value: string): boolean => {
      return pattern.test(value);
    },
};

// ============================================================================
// CASE CONVERTERS (Nativo)
// ============================================================================

/**
 * Converte para camelCase
 */
export function camelCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ""))
    .replace(/^[A-Z]/, (c) => c.toLowerCase());
}

/**
 * Converte para snake_case
 */
export function snakeCase(str: string): string {
  return str
    .replace(/([A-Z])/g, "_$1")
    .replace(/[-\s]+/g, "_")
    .toLowerCase()
    .replace(/^_/, "");
}

/**
 * Converte para kebab-case
 */
export function kebabCase(str: string): string {
  return str
    .replace(/([A-Z])/g, "-$1")
    .replace(/[_\s]+/g, "-")
    .toLowerCase()
    .replace(/^-/, "");
}

/**
 * Converte para PascalCase
 */
export function pascalCase(str: string): string {
  return camelCase(str).replace(/^[a-z]/, (c) => c.toUpperCase());
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  generateUUID,
  deepClone,
  deepMerge,
  omit,
  pick,
  get,
  set,
  debounce,
  throttle,
  retry,
  sleep,
  batchProcess,
  parallelProcess,
  sha256,
  validators,
  camelCase,
  snakeCase,
  kebabCase,
  pascalCase,
};
