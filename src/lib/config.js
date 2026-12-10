// Public values: safe to ship in the browser. Access is enforced by Row Level Security in Supabase.
// Never put the service_role / secret key anywhere in this project.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://ofjeckpfxmeyibcrvhlr.supabase.co'
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_ZPnBmQcFlfcPmg6B81deKA_6JitwQp7'
