import { pgTable, text, timestamp, uuid, integer } from 'drizzle-orm/pg-core';

export const documents = pgTable('documents', {
  id: uuid('id').primaryKey().defaultRandom(),
  user_id: text('user_id'),
  status: text('status').notNull().$type<'pending' | 'processing' | 'completed' | 'failed'>(),
  tipo: text('tipo').notNull(),
  area: text('area'),
  tribunal: text('tribunal'),
  partes: text('partes'),
  pedido: text('pedido'),
  factos: text('factos').notNull(),
  fontes: text('fontes'),
  contextoAdicional: text('contexto_adicional'),
  preset: text('preset').$type<'fast' | 'balanced' | 'thorough' | 'custom'>().notNull().default('balanced'),
  reasoning_effort: text('reasoning_effort').$type<'low' | 'medium' | 'high'>().notNull().default('high'),
  reasoning_summary: text('reasoning_summary').$type<'auto' | 'concise' | 'detailed'>().notNull().default('detailed'),
  output_text: text('output_text'),
  raw_output: text('raw_output'),
  error_message: text('error_message'),
  // Token usage fields (optional, filled after generation)
  prompt_tokens: integer('prompt_tokens'),
  completion_tokens: integer('completion_tokens'),
  total_tokens: integer('total_tokens'),
  model: text('model'),
  cost_cents: integer('cost_cents'),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
  completed_at: timestamp('completed_at'),
});

export type Document = typeof documents.$inferSelect;
export type NewDocument = typeof documents.$inferInsert;

// Track a user's plan/quota
export const user_plans = pgTable('user_plans', {
  user_id: text('user_id').primaryKey(),
  plan_id: text('plan_id').notNull(),
  token_quota_total: integer('token_quota_total').notNull(),
  token_quota_renew_at: timestamp('token_quota_renew_at').notNull(),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
});

export type UserPlan = typeof user_plans.$inferSelect;
export type NewUserPlan = typeof user_plans.$inferInsert;

// Immutable ledger of token consumption per document/run
export const token_ledger = pgTable('token_ledger', {
  id: uuid('id').primaryKey().defaultRandom(),
  user_id: text('user_id').notNull(),
  document_id: uuid('document_id').notNull(),
  prompt_tokens: integer('prompt_tokens'),
  completion_tokens: integer('completion_tokens'),
  total_tokens: integer('total_tokens'),
  model: text('model'),
  cost_cents: integer('cost_cents'),
  created_at: timestamp('created_at').notNull().defaultNow(),
});

export type TokenLedger = typeof token_ledger.$inferSelect;
export type NewTokenLedger = typeof token_ledger.$inferInsert;

