"use client";

import { useState } from "react";
import { type ActionItem, extractActionItems } from "@/lib/api";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ActionItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleExtract() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      setResult(await extractActionItems(transcript));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-10">
      <h1 className="text-2xl font-semibold">AI Meeting Notes Organizer</h1>

      <textarea
        value={transcript}
        onChange={(e) => setTranscript(e.target.value)}
        aria-label="Meeting notes"
        placeholder="Paste raw meeting notes here..."
        rows={14}
        className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
      />

      <button
        onClick={handleExtract}
        disabled={loading || !transcript.trim()}
        className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Extracting..." : "Extract Action Items"}
      </button>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {result?.length === 0 && <p className="text-sm text-gray-500">No action items found.</p>}

      {result && result.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-2 font-medium">Task</th>
                <th className="px-4 py-2 font-medium">Owner</th>
                <th className="px-4 py-2 font-medium">Due Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {result.map((item, i) => (
                <tr key={i}>
                  <td className="px-4 py-2" title={item.source_text}>
                    {item.task}
                  </td>
                  <td className="px-4 py-2">
                    {item.owner ?? <span className="text-gray-400">Unassigned</span>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2">
                    {item.due_date ?? <span className="text-gray-400">Not specified</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
