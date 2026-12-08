"use client";
export function Del({ action, id, msg, label = "Delete" }: { action: (fd: FormData) => Promise<void>; id: string; msg: string; label?: string }) {
  return (
    <form action={action} onSubmit={(e) => { if (!window.confirm(msg)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button className="rounded-full border border-red-400/30 px-3 py-1 text-xs text-red-300 transition hover:bg-red-500/10">{label}</button>
    </form>
  );
}
