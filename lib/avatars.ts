/** Turns stored avatar paths into short-lived signed URLs: { [path]: url } */
export async function signedAvatars(sb: any, rows: { avatar_url?: string | null }[]): Promise<Record<string, string>> {
  const paths = [...new Set(rows.map((r) => r?.avatar_url).filter(Boolean))] as string[];
  if (!paths.length) return {};
  const { data } = await sb.storage.from("avatars").createSignedUrls(paths, 3600);
  return Object.fromEntries((data ?? []).filter((d: any) => d.signedUrl && d.path).map((d: any) => [d.path, d.signedUrl]));
}
