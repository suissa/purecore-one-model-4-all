/**
 * @purecore/one-model-4-all - Prisma Schema to JSON Schema Generator
 *
 * Converte schema.prisma para JSON Schema padrão (draft-07).
 *
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║ FUNCIONALIDADES                                                          ║
 * ╠══════════════════════════════════════════════════════════════════════════╣
 * ║ 1. Parse de schema.prisma para AST                                       ║
 * ║ 2. Conversão de tipos Prisma → JSON Schema                               ║
 * ║ 3. Suporte a relações (one-to-one, one-to-many, many-to-many)            ║
 * ║ 4. Suporte a enums                                                       ║
 * ║ 5. Validações automáticas (required, nullable)                           ║
 * ║ 6. Default values                                                        ║
 * ║ 7. Export para arquivo .json                                             ║
 * ║ 8. Compatível com OpenAPI 3.0                                            ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

// ============================================================================
// TYPES
// ============================================================================

/** Tipo de campo Prisma */
export type PrismaFieldType =
  | "String"
  | "Int"
  | "Float"
  | "Boolean"
  | "DateTime"
  | "Json"
  | "BigInt"
  | "Decimal"
  | "Bytes";

/** Campo do modelo Prisma */
export interface PrismaField {
  name: string;
  type: string;
  isArray: boolean;
  isOptional: boolean;
  isId: boolean;
  isUnique: boolean;
  isUpdatedAt: boolean;
  isCreatedAt: boolean;
  default?: any;
  relation?: PrismaRelation;
  documentation?: string;
}

/** Relação Prisma */
export interface PrismaRelation {
  name?: string;
  fields?: string[];
  references?: string[];
  model: string;
}

/** Modelo Prisma */
export interface PrismaModel {
  name: string;
  fields: PrismaField[];
  documentation?: string;
  uniqueConstraints?: string[][];
  indexes?: string[][];
}

/** Enum Prisma */
export interface PrismaEnum {
  name: string;
  values: string[];
  documentation?: string;
}

/** Schema Prisma parseado */
export interface ParsedPrismaSchema {
  models: PrismaModel[];
  enums: PrismaEnum[];
  datasource?: {
    provider: string;
    url: string;
  };
  generator?: {
    provider: string;
    output?: string;
  };
}

/** JSON Schema Output */
export interface JSONSchema {
  $schema: string;
  $id?: string;
  title?: string;
  description?: string;
  type: string;
  definitions?: Record<string, JSONSchemaDefinition>;
  properties?: Record<string, JSONSchemaProperty>;
  required?: string[];
  additionalProperties?: boolean;
}

export interface JSONSchemaDefinition {
  type?: string | string[];
  title?: string;
  description?: string;
  properties?: Record<string, JSONSchemaProperty>;
  required?: string[];
  additionalProperties?: boolean;
  enum?: string[];
  items?: JSONSchemaProperty;
  $ref?: string;
}

export interface JSONSchemaProperty {
  type?: string | string[];
  format?: string;
  description?: string;
  default?: any;
  enum?: string[];
  items?: JSONSchemaProperty;
  $ref?: string;
  nullable?: boolean;
  readOnly?: boolean;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
}

// ============================================================================
// MAPEAMENTO DE TIPOS
// ============================================================================

/** Mapeamento Prisma → JSON Schema */
const PRISMA_TO_JSON_SCHEMA: Record<string, { type: string; format?: string }> =
  {
    String: { type: "string" },
    Int: { type: "integer" },
    Float: { type: "number" },
    Boolean: { type: "boolean" },
    DateTime: { type: "string", format: "date-time" },
    Json: { type: "object" },
    BigInt: { type: "integer", format: "int64" },
    Decimal: { type: "number" },
    Bytes: { type: "string", format: "byte" },
  };

// ============================================================================
// PARSER
// ============================================================================

/**
 * Faz parse do conteúdo de um schema.prisma
 */
export function parsePrismaSchema(schemaContent: string): ParsedPrismaSchema {
  const result: ParsedPrismaSchema = {
    models: [],
    enums: [],
  };

  const lines = schemaContent.split("\n");
  let currentBlock: "model" | "enum" | "datasource" | "generator" | null = null;
  let currentModel: PrismaModel | null = null;
  let currentEnum: PrismaEnum | null = null;
  let blockDocumentation: string | undefined;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Skip empty lines and comments (except doc comments)
    if (!line || (line.startsWith("//") && !line.startsWith("///"))) continue;

    // Doc comments
    if (line.startsWith("///")) {
      blockDocumentation =
        (blockDocumentation || "") + line.substring(3).trim() + "\n";
      continue;
    }

    // Model start
    if (line.startsWith("model ")) {
      const name = line.match(/model\s+(\w+)/)?.[1];
      if (name) {
        currentBlock = "model";
        currentModel = {
          name,
          fields: [],
          documentation: blockDocumentation?.trim(),
        };
        blockDocumentation = undefined;
      }
      continue;
    }

    // Enum start
    if (line.startsWith("enum ")) {
      const name = line.match(/enum\s+(\w+)/)?.[1];
      if (name) {
        currentBlock = "enum";
        currentEnum = {
          name,
          values: [],
          documentation: blockDocumentation?.trim(),
        };
        blockDocumentation = undefined;
      }
      continue;
    }

    // Datasource start
    if (line.startsWith("datasource ")) {
      currentBlock = "datasource";
      result.datasource = { provider: "", url: "" };
      continue;
    }

    // Generator start
    if (line.startsWith("generator ")) {
      currentBlock = "generator";
      result.generator = { provider: "" };
      continue;
    }

    // Block end
    if (line === "}") {
      if (currentBlock === "model" && currentModel) {
        result.models.push(currentModel);
        currentModel = null;
      } else if (currentBlock === "enum" && currentEnum) {
        result.enums.push(currentEnum);
        currentEnum = null;
      }
      currentBlock = null;
      continue;
    }

    // Parse content based on current block
    if (currentBlock === "model" && currentModel) {
      const field = parseField(line);
      if (field) {
        currentModel.fields.push(field);
      }
    } else if (currentBlock === "enum" && currentEnum) {
      // Enum value
      const value = line.trim();
      if (value && !value.startsWith("@@")) {
        currentEnum.values.push(value);
      }
    } else if (currentBlock === "datasource" && result.datasource) {
      const providerMatch = line.match(/provider\s*=\s*"(\w+)"/);
      if (providerMatch) result.datasource.provider = providerMatch[1];
      const urlMatch = line.match(/url\s*=\s*(.+)/);
      if (urlMatch) result.datasource.url = urlMatch[1].trim();
    } else if (currentBlock === "generator" && result.generator) {
      const providerMatch = line.match(/provider\s*=\s*"(.+)"/);
      if (providerMatch) result.generator.provider = providerMatch[1];
      const outputMatch = line.match(/output\s*=\s*"(.+)"/);
      if (outputMatch) result.generator.output = outputMatch[1];
    }
  }

  return result;
}

/**
 * Faz parse de uma linha de campo do modelo
 */
function parseField(line: string): PrismaField | null {
  // Skip model-level attributes
  if (line.startsWith("@@")) return null;

  // Regex para capturar: nome tipo modificadores atributos
  const fieldMatch = line.match(/^(\w+)\s+(\w+)(\[\])?(\?)?(.*)$/);
  if (!fieldMatch) return null;

  const [, name, type, isArray, isOptional, rest] = fieldMatch;

  const field: PrismaField = {
    name,
    type,
    isArray: !!isArray,
    isOptional: !!isOptional,
    isId: rest.includes("@id"),
    isUnique: rest.includes("@unique"),
    isUpdatedAt: rest.includes("@updatedAt"),
    isCreatedAt:
      rest.includes("@default(now())") &&
      name.toLowerCase().includes("created"),
  };

  // Parse default value
  const defaultMatch = rest.match(/@default\(([^)]+)\)/);
  if (defaultMatch) {
    const defaultValue = defaultMatch[1];
    // Parse different default types
    if (defaultValue === "now()") {
      field.default = "now()";
    } else if (defaultValue === "autoincrement()") {
      field.default = "autoincrement()";
    } else if (defaultValue === "uuid()") {
      field.default = "uuid()";
    } else if (defaultValue === "cuid()") {
      field.default = "cuid()";
    } else if (defaultValue === "true" || defaultValue === "false") {
      field.default = defaultValue === "true";
    } else if (!isNaN(Number(defaultValue))) {
      field.default = Number(defaultValue);
    } else {
      field.default = defaultValue.replace(/"/g, "");
    }
  }

  // Parse relation
  const relationMatch = rest.match(/@relation\(([^)]+)\)/);
  if (relationMatch) {
    const relationContent = relationMatch[1];
    const fieldsMatch = relationContent.match(/fields:\s*\[([^\]]+)\]/);
    const referencesMatch = relationContent.match(/references:\s*\[([^\]]+)\]/);
    const nameMatch = relationContent.match(/"(\w+)"/);

    field.relation = {
      model: type,
      name: nameMatch?.[1],
      fields: fieldsMatch?.[1].split(",").map((s) => s.trim()),
      references: referencesMatch?.[1].split(",").map((s) => s.trim()),
    };
  }

  return field;
}

// ============================================================================
// GENERATOR
// ============================================================================

export interface GeneratorOptions {
  /** Título do schema */
  title?: string;
  /** Descrição do schema */
  description?: string;
  /** Base URI para $id */
  baseUri?: string;
  /** Gerar definições separadas para cada modelo */
  separateDefinitions?: boolean;
  /** Incluir campos gerados automaticamente (id, createdAt, updatedAt) */
  includeGeneratedFields?: boolean;
  /** Modo de required fields (strict = todos não-opcionais, loose = apenas @id) */
  requiredMode?: "strict" | "loose";
  /** Gerar schema compatível com OpenAPI 3.0 */
  openApiCompatible?: boolean;
}

/**
 * Gera JSON Schema a partir de schema.prisma parseado
 */
export function generateJSONSchema(
  parsed: ParsedPrismaSchema,
  options: GeneratorOptions = {}
): JSONSchema {
  const {
    title = "Prisma Schema",
    description = "Auto-generated from schema.prisma",
    baseUri = "https://example.com/schemas",
    separateDefinitions = true,
    includeGeneratedFields = true,
    requiredMode = "strict",
    openApiCompatible = false,
  } = options;

  const schema: JSONSchema = {
    $schema: openApiCompatible
      ? "https://json-schema.org/draft/2020-12/schema"
      : "http://json-schema.org/draft-07/schema#",
    $id: `${baseUri}/schema.json`,
    title,
    description,
    type: "object",
    definitions: {},
  };

  // Add enums to definitions
  for (const prismaEnum of parsed.enums) {
    schema.definitions![prismaEnum.name] = {
      type: "string",
      title: prismaEnum.name,
      description: prismaEnum.documentation,
      enum: prismaEnum.values,
    };
  }

  // Add models to definitions
  for (const model of parsed.models) {
    const modelDef = generateModelDefinition(model, parsed.enums, {
      includeGeneratedFields,
      requiredMode,
      openApiCompatible,
    });
    schema.definitions![model.name] = modelDef;

    // Also generate Create/Update input types
    schema.definitions![`${model.name}CreateInput`] =
      generateCreateInputDefinition(model, parsed.enums);
    schema.definitions![`${model.name}UpdateInput`] =
      generateUpdateInputDefinition(model, parsed.enums);
  }

  return schema;
}

/**
 * Gera definição de modelo
 */
function generateModelDefinition(
  model: PrismaModel,
  enums: PrismaEnum[],
  options: {
    includeGeneratedFields: boolean;
    requiredMode: "strict" | "loose";
    openApiCompatible: boolean;
  }
): JSONSchemaDefinition {
  const properties: Record<string, JSONSchemaProperty> = {};
  const required: string[] = [];

  for (const field of model.fields) {
    // Skip relation fields (they reference other models)
    if (field.relation && !field.relation.fields) continue;

    // Skip generated fields if option is false
    if (!options.includeGeneratedFields) {
      if (field.isId && field.default === "uuid()") continue;
      if (field.isCreatedAt || field.isUpdatedAt) continue;
    }

    const prop = fieldToProperty(field, enums, options.openApiCompatible);
    properties[field.name] = prop;

    // Determine if required
    if (options.requiredMode === "strict") {
      if (!field.isOptional && field.default === undefined && !field.isArray) {
        required.push(field.name);
      }
    } else {
      if (field.isId) {
        required.push(field.name);
      }
    }
  }

  return {
    type: "object",
    title: model.name,
    description: model.documentation,
    properties,
    required: required.length > 0 ? required : undefined,
    additionalProperties: false,
  };
}

/**
 * Gera definição de CreateInput (sem id, createdAt, updatedAt)
 */
function generateCreateInputDefinition(
  model: PrismaModel,
  enums: PrismaEnum[]
): JSONSchemaDefinition {
  const properties: Record<string, JSONSchemaProperty> = {};
  const required: string[] = [];

  for (const field of model.fields) {
    // Skip auto-generated fields
    if (field.isId) continue;
    if (field.isCreatedAt || field.isUpdatedAt) continue;
    if (field.relation && !field.relation.fields) continue;

    const prop = fieldToProperty(field, enums, false);
    properties[field.name] = prop;

    if (!field.isOptional && field.default === undefined && !field.isArray) {
      required.push(field.name);
    }
  }

  return {
    type: "object",
    title: `${model.name}CreateInput`,
    description: `Input for creating a ${model.name}`,
    properties,
    required: required.length > 0 ? required : undefined,
    additionalProperties: false,
  };
}

/**
 * Gera definição de UpdateInput (todos opcionais)
 */
function generateUpdateInputDefinition(
  model: PrismaModel,
  enums: PrismaEnum[]
): JSONSchemaDefinition {
  const properties: Record<string, JSONSchemaProperty> = {};

  for (const field of model.fields) {
    // Skip auto-generated fields
    if (field.isId) continue;
    if (field.isCreatedAt || field.isUpdatedAt) continue;
    if (field.relation && !field.relation.fields) continue;

    const prop = fieldToProperty(field, enums, false);
    properties[field.name] = prop;
  }

  return {
    type: "object",
    title: `${model.name}UpdateInput`,
    description: `Input for updating a ${model.name}`,
    properties,
    additionalProperties: false,
  };
}

/**
 * Converte campo Prisma para propriedade JSON Schema
 */
function fieldToProperty(
  field: PrismaField,
  enums: PrismaEnum[],
  openApiCompatible: boolean
): JSONSchemaProperty {
  // Check if it's an enum
  const isEnum = enums.some((e) => e.name === field.type);

  if (isEnum) {
    const enumDef = enums.find((e) => e.name === field.type)!;

    if (field.isArray) {
      return {
        type: "array",
        items: { enum: enumDef.values },
      };
    }

    const prop: JSONSchemaProperty = {
      enum: enumDef.values,
    };

    if (field.isOptional && openApiCompatible) {
      prop.nullable = true;
    }

    return prop;
  }

  // Check if it's a relation to another model
  if (field.relation) {
    if (field.isArray) {
      return {
        type: "array",
        items: { $ref: `#/definitions/${field.type}` },
      };
    }
    return { $ref: `#/definitions/${field.type}` };
  }

  // Map Prisma type to JSON Schema
  const mapping = PRISMA_TO_JSON_SCHEMA[field.type];

  if (!mapping) {
    // Unknown type, treat as reference to another model
    if (field.isArray) {
      return {
        type: "array",
        items: { $ref: `#/definitions/${field.type}` },
      };
    }
    return { $ref: `#/definitions/${field.type}` };
  }

  const prop: JSONSchemaProperty = {
    type: mapping.type,
  };

  if (mapping.format) {
    prop.format = mapping.format;
  }

  if (field.isArray) {
    return {
      type: "array",
      items: prop,
    };
  }

  if (field.isOptional) {
    if (openApiCompatible) {
      prop.nullable = true;
    } else {
      prop.type = [mapping.type, "null"];
    }
  }

  if (
    field.default !== undefined &&
    !["now()", "uuid()", "cuid()", "autoincrement()"].includes(
      String(field.default)
    )
  ) {
    prop.default = field.default;
  }

  if (field.isId || field.isCreatedAt || field.isUpdatedAt) {
    prop.readOnly = true;
  }

  return prop;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Converte schema.prisma para JSON Schema (convenience function)
 */
export function prismaToJSONSchema(
  schemaContent: string,
  options?: GeneratorOptions
): JSONSchema {
  const parsed = parsePrismaSchema(schemaContent);
  return generateJSONSchema(parsed, options);
}

/**
 * Gera JSON Schema para um modelo específico
 */
export function generateModelSchema(
  parsed: ParsedPrismaSchema,
  modelName: string,
  options?: GeneratorOptions
): JSONSchemaDefinition | null {
  const model = parsed.models.find((m) => m.name === modelName);
  if (!model) return null;

  return generateModelDefinition(model, parsed.enums, {
    includeGeneratedFields: options?.includeGeneratedFields ?? true,
    requiredMode: options?.requiredMode ?? "strict",
    openApiCompatible: options?.openApiCompatible ?? false,
  });
}

/**
 * Gera JSON Schema como string formatada
 */
export function generateJSONSchemaString(
  schemaContent: string,
  options?: GeneratorOptions
): string {
  const schema = prismaToJSONSchema(schemaContent, options);
  return JSON.stringify(schema, null, 2);
}

// ============================================================================
// NODE.JS FILE UTILITIES
// ============================================================================

/**
 * Lê schema.prisma e gera JSON Schema (Node.js only)
 */
export async function generateFromFile(
  prismaSchemaPath: string,
  outputPath?: string,
  options?: GeneratorOptions
): Promise<JSONSchema> {
  // Dynamic import para funcionar em browser também
  const fs = await import("fs").then((m) => m.promises).catch(() => null);

  if (!fs) {
    throw new Error("File operations only available in Node.js environment");
  }

  const schemaContent = await fs.readFile(prismaSchemaPath, "utf-8");
  const jsonSchema = prismaToJSONSchema(schemaContent, options);

  if (outputPath) {
    await fs.writeFile(
      outputPath,
      JSON.stringify(jsonSchema, null, 2),
      "utf-8"
    );
  }

  return jsonSchema;
}

// ============================================================================
// CLI SUPPORT
// ============================================================================

/**
 * Handler para uso via CLI
 */
export async function cli(args: string[]): Promise<void> {
  const fs = await import("fs").then((m) => m.promises);

  if (args.length < 1) {
    console.log(`
Usage: prisma-to-jsonschema <schema.prisma> [output.json] [options]

Options:
  --title <title>       Title for the JSON Schema
  --description <desc>  Description for the JSON Schema
  --base-uri <uri>      Base URI for $id
  --openapi             Generate OpenAPI 3.0 compatible schema
  --no-generated        Exclude auto-generated fields (id, createdAt, etc)
  --loose               Only mark @id fields as required

Example:
  prisma-to-jsonschema ./prisma/schema.prisma ./schema.json --openapi
`);
    return;
  }

  const inputPath = args[0];
  const outputPath = args[1] || inputPath.replace(".prisma", ".json");

  const options: GeneratorOptions = {};

  for (let i = 2; i < args.length; i++) {
    switch (args[i]) {
      case "--title":
        options.title = args[++i];
        break;
      case "--description":
        options.description = args[++i];
        break;
      case "--base-uri":
        options.baseUri = args[++i];
        break;
      case "--openapi":
        options.openApiCompatible = true;
        break;
      case "--no-generated":
        options.includeGeneratedFields = false;
        break;
      case "--loose":
        options.requiredMode = "loose";
        break;
    }
  }

  try {
    const schema = await generateFromFile(inputPath, outputPath, options);
    console.log(`✅ Generated JSON Schema: ${outputPath}`);
    console.log(`   Models: ${Object.keys(schema.definitions || {}).length}`);
  } catch (error: any) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  parsePrismaSchema,
  generateJSONSchema,
  prismaToJSONSchema,
  generateModelSchema,
  generateJSONSchemaString,
  generateFromFile,
  cli,
};
