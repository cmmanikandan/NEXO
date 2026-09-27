import { supabaseRepo } from './supabaseRepo';
import { memoryDb } from './memoryDb';

// Automatically choose Supabase PostgreSQL when DATABASE_URL is available
const useSupabase = Boolean(process.env.DATABASE_URL);

if (useSupabase) {
  console.log('🔗 Database Layer: Using Live Supabase PostgreSQL');
} else {
  console.log('💾 Database Layer: Using In-Memory Fallback');
}

export const db = useSupabase ? supabaseRepo : memoryDb;
