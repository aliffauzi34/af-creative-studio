import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, normalizeLocale, type Locale } from "@/lib/i18n";

export async function getRequestLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    const cookieVal = cookieStore.get(LOCALE_COOKIE)?.value;
    if (cookieVal === "en" || cookieVal === "id") {
      return cookieVal;
    }

    const headerStore = await headers();
    const acceptLang = headerStore.get("accept-language");
    if (acceptLang) {
      const firstTag = acceptLang.split(",")[0]?.trim().toLowerCase() || "";
      if (firstTag.startsWith("id")) {
        return "id";
      }
    }
  } catch {
    // fallback safely during static/edge contexts
  }
  return "en";
}

export { normalizeLocale };
