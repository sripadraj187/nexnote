import { createClient } from "@supabase/supabase-js";
import type { FontProfile } from "./fonts";

const BUCKET = "handwriting-fonts";
type ProfileRow = CloudFontProfile & { user_id: string; created_at: string; updated_at: string };
type Database = {
  public: {
    Tables: {
      handwriting_profiles: {
        Row: ProfileRow;
        Insert: Omit<ProfileRow, "created_at" | "updated_at">;
        Update: Partial<ProfileRow>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
  };
};
let client: ReturnType<typeof createClient<Database>> | undefined;

export function handwritingCloud() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Private font storage has not been configured.");
  client ??= createClient<Database>(url, key, { auth: { detectSessionInUrl: false } });
  return client;
}

export type CloudFontProfile = {
  id: string;
  name: string;
  supported_characters: string;
  font_storage_path: string;
};

export async function listCloudProfiles(): Promise<CloudFontProfile[]> {
  const { data, error } = await handwritingCloud().from("handwriting_profiles")
    .select("id, name, supported_characters, font_storage_path").order("created_at", { ascending: true });
  if (error) throw new Error("Could not list private fonts. Check the Supabase migration and try again.");
  return data;
}

export async function downloadCloudProfile(profile: CloudFontProfile) {
  const { data, error } = await handwritingCloud().storage.from(BUCKET).download(profile.font_storage_path);
  if (error || !data) throw new Error("Could not download this private font. Sign in again or choose another style.");
  return data.arrayBuffer();
}

export async function saveCloudProfile(profile: FontProfile, userId: string): Promise<CloudFontProfile> {
  const client = handwritingCloud();
  const path = `${userId}/${profile.id}.${profile.format}`;
  const metadata = { id: profile.id, name: profile.name, supported_characters: profile.characters, font_storage_path: path };
  const { error: uploadError } = await client.storage.from(BUCKET).upload(path, profile.bytes, {
    contentType: profile.format === "otf" ? "font/otf" : "font/ttf",
  });
  if (uploadError) throw new Error("Could not upload the font. Check your sign-in and storage setup.");
  const { error: insertError } = await client.from("handwriting_profiles").insert({ ...metadata, user_id: userId });
  if (insertError) {
    const { error: cleanupError } = await client.storage.from(BUCKET).remove([path]);
    throw new Error(cleanupError
      ? "Could not save the profile or remove its private upload. Retry after checking your Supabase storage setup."
      : "Could not save the profile. Check the Supabase migration and try again.");
  }
  return metadata;
}

export async function deleteCloudProfile(profile: CloudFontProfile) {
  const client = handwritingCloud();
  const { error: fileError } = await client.storage.from(BUCKET).remove([profile.font_storage_path]);
  if (fileError) throw new Error("Could not remove the private font file. Try deleting again.");
  const { error } = await client.from("handwriting_profiles").delete().eq("id", profile.id);
  if (error) throw new Error("The file was removed. Try deleting again to remove the profile entry.");
}
