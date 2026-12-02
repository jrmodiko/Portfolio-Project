"use server";

import { createServerClient } from "@/lib/supabase-server";

export interface AboutContent {
  id: string;
  key: string;
  value: string;
  created_at: string;
  updated_at: string;
}

/**
 * Fetch all about content settings as a key-value map.
 * Falls back to empty object if the table doesn't exist yet.
 */
export async function getAboutContent(): Promise<Record<string, string>> {
  const supabase = createServerClient();
  try {
    const { data, error } = await supabase
      .from("about_settings")
      .select("key, value")
      .order("key", { ascending: true });

    if (error) {
      console.warn("[getAboutContent] about_settings table not available yet:", error);
      return {};
    }

    const result: Record<string, string> = {};
    (data ?? []).forEach((row) => {
      result[row.key] = row.value;
    });
    return result;
  } catch (err) {
    console.warn("[getAboutContent] Failed to load about content:", err);
    return {};
  }
}

/**
 * Update or insert a single about content setting.
 */
export async function setAboutContent(
  key: string,
  value: string
): Promise<{ error: string | null }> {
  const supabase = createServerClient();

  try {
    const { error } = await supabase
      .from("about_settings")
      .upsert(
        { key, value, updated_at: new Date().toISOString() },
        { onConflict: "key" }
      );

    if (error) {
      console.error("[setAboutContent] Supabase error:", error);
      return { error: error.message };
    }

    return { error: null };
  } catch (err) {
    console.error("[setAboutContent] Unexpected error:", err);
    return { error: "Failed to save. Make sure the about_settings table exists in Supabase." };
  }
}