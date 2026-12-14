
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

console.log("Supabase URL available:", Boolean(supabaseUrl));
console.log("Supabase URL starts with HTTPS:", supabaseUrl?.startsWith("https://"));
console.log("Supabase URL first characters:", JSON.stringify(supabaseUrl?.slice(0, 8)));
console.log("Supabase URL has extra spaces:", supabaseUrl !== supabaseUrl?.trim());
console.log("Supabase key available:", Boolean(supabaseKey));

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables.");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
