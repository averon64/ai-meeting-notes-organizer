// Backend base URL. Override with NEXT_PUBLIC_API_URL in .env.local.
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export type ActionItem = {
  task: string;
  owner: string | null;
  due_date: string | null; // YYYY-MM-DD
  source_text: string;
};

// POSTs the transcript to the backend's /extract and returns its action items.
// Throws an Error whose message can be shown to the user.
export async function extractActionItems(transcript: string): Promise<ActionItem[]> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/extract`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transcript }),
    });
  } catch {
    throw new Error(
      `Could not reach the backend at ${API_BASE_URL}. Check that it's running and that ` +
        `its CORS_ORIGINS includes ${window.location.origin}.`,
    );
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(
      typeof data?.detail === "string" ? data.detail : `Request failed (HTTP ${res.status}).`,
    );
  }
  return data.action_items;
}
