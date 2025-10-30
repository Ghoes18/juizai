import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

const hasUrl = !!process.env.DATABASE_URL;

let dbCredentials;
if (hasUrl) {
  dbCredentials = { url: process.env.DATABASE_URL as string };
} else {
  // Use a different variable for the raw password
  const rawPassword = process.env.PGPASSWORD as string;
  const encodedPassword = encodeURIComponent(rawPassword);

  const connectionUrl = `postgresql://${process.env.PGUSER}:${encodedPassword}@${process.env.PGHOST}:${process.env.PGPORT}/${process.env.PGDATABASE}`;

  dbCredentials = { url: connectionUrl };
}

export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: dbCredentials,
} as const);