import { redirect } from "next/navigation";
/** Redirect back to a page with a success (m) or error (e) message shown at the top. */
export function back(path: string, kind: "m" | "e", msg: string): never {
  redirect(`${path}${path.includes("?") ? "&" : "?"}${kind}=${encodeURIComponent(msg)}`);
}
