import { cookies } from "next/headers";
import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import { getSupabasePublicConfig } from "./config";

/** Supabase client dùng trong Server Component / Route Handler. */
export function createClient() {
  const { url, anonKey } = getSupabasePublicConfig();
  const cookieStore = cookies();
  const cookieAdapter: CookieMethodsServer = {
    getAll() {
      return cookieStore.getAll();
    },
    setAll(cookiesToSet) {
      try {
        cookiesToSet.forEach(({ name, value, options }) =>
          cookieStore.set(name, value, options),
        );
      } catch {
        // Bỏ qua khi gọi từ Server Component (không được set cookie).
      }
    },
  };
  return createServerClient(url, anonKey, { cookies: cookieAdapter });
}
