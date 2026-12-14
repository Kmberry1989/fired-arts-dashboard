export async function readGeneratedCopy(response: Pick<Response, 'ok' | 'json'>): Promise<string> {
  const data = await response.json().catch(() => null);
  if (!response.ok || !data || typeof data.result !== 'string' || !data.result.trim()) {
    throw new Error(typeof data?.error === 'string' ? data.error : 'No copy was returned. Please try again.');
  }
  return data.result.trim();
}
