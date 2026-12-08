export const dt = (v: string) => new Date(v).toLocaleString("en-GB", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" });
export const toPK = (local: string) => new Date(local + "+05:00").toISOString(); // datetime-local entered in Pakistan time
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
