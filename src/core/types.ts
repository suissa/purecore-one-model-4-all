export declare const __brand: unique symbol;
export declare const __entity: unique symbol;

// Utilitário para criar tipos opacos (Branded Types)
export type Brand<T, Label extends string> = T & { readonly [__brand]: Label };

// O tipo ID genérico que carrega a semântica da Entidade
export type EntityId<Entity, BaseType extends string | number = string> = 
  Brand<BaseType, 'EntityId'> & { readonly [__entity]?: Entity };

// Helper para converter string/number para EntityId de forma segura (cast)
export function toEntityId<Entity, BaseType extends string | number = string>(id: BaseType): EntityId<Entity, BaseType> {
  return id as unknown as EntityId<Entity, BaseType>;
}

// Interface base que toda entidade deve ter
export interface BaseEntity<T = any> {
  id: EntityId<T, any>;
  createdAt: Date;
  updatedAt: Date;
}

// Utilitário para remover campos gerados automaticamente na criação
export type CreateInput<T> = Omit<T, 'id' | 'createdAt' | 'updatedAt'>;
// Utilitário para atualizações parciais
export type UpdateInput<T> = Partial<Omit<T, 'id' | 'createdAt' | 'updatedAt'>>;
