import 'dotenv/config';
import { DataSource } from 'typeorm';
import { ALL_ENTITIES } from '../config/database.config';

const databaseUrl = process.env.DATABASE_URL || '';
const useSsl =
  process.env.DATABASE_SSL === 'true' || databaseUrl.includes('supabase');

export default new DataSource({
  type: 'postgres',
  url: databaseUrl,
  entities: ALL_ENTITIES,
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
  ssl: useSsl ? { rejectUnauthorized: false } : false,
});
