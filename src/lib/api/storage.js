import { requireSupabase } from "../supabase";

const PROFILE_AVATAR_BUCKET = "profile-avatars";

function extForFile(file) {
  const name = String(file?.name || "");
  const match = name.match(/\.([a-zA-Z0-9]+)$/);
  return match ? match[1].toLowerCase() : "png";
}

export async function uploadProfileAvatar(userId, file) {
  const client = requireSupabase();
  const extension = extForFile(file);
  const filePath = `${userId}/avatar-${Date.now()}.${extension}`;

  const { error: uploadError } = await client.storage
    .from(PROFILE_AVATAR_BUCKET)
    .upload(filePath, file, {
      cacheControl: "3600",
      contentType: file.type || undefined,
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data } = client.storage
    .from(PROFILE_AVATAR_BUCKET)
    .getPublicUrl(filePath);

  return {
    path: filePath,
    publicUrl: data.publicUrl,
  };
}
