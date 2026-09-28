import { supabaseRepo } from './supabaseRepo';
import { memoryDb } from './memoryDb';

// Automatically choose Supabase PostgreSQL when DATABASE_URL is available
const useSupabase = Boolean(process.env.DATABASE_URL);

if (useSupabase) {
  console.log('🔗 Database Layer: Using Live Supabase PostgreSQL with memory fallback');
} else {
  console.log('💾 Database Layer: Using In-Memory Storage');
}

function createResilientDb(primary: typeof supabaseRepo, fallback: typeof memoryDb): typeof supabaseRepo {
  let hasFailed = false;
  return new Proxy(primary, {
    get(target, prop, receiver) {
      const orig = (target as any)[prop];
      if (typeof orig !== 'function') {
        return orig;
      }
      return async function (...args: any[]) {
        if (hasFailed) {
          return (fallback as any)[prop](...args);
        }
        try {
          return await orig.apply(target, args);
        } catch (err: any) {
          const isNetworkError =
            err.code === 'ENETUNREACH' ||
            err.code === 'ECONNREFUSED' ||
            err.code === 'ETIMEDOUT' ||
            err.code === 'ENOTFOUND' ||
            err.name === 'TimeoutError' ||
            err.message?.includes('connect') ||
            err.message?.includes('timeout') ||
            err.message?.includes('Connection terminated');

          if (isNetworkError) {
            console.error(`⚠️ Supabase network error on ${String(prop)} (${err.code || err.message}). Gracefully falling back to memoryDb.`);
            hasFailed = true;
            return (fallback as any)[prop](...args);
          }
          throw err;
        }
      };
    }
  });
}

export const db = useSupabase ? createResilientDb(supabaseRepo, memoryDb) : memoryDb;

