import { drizzle } from 'drizzle-orm/d1';

// Cloudflare Pages mein DB variable automatically wrangler.toml se aata hai
export const db = drizzle(process.env.DB);
