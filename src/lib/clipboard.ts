export async function writeClipboard(text: string, clipboard?: Pick<Clipboard, 'writeText'>): Promise<void> {
  if (!clipboard?.writeText) throw new Error('Clipboard access is unavailable in this browser.');
  await clipboard.writeText(text);
}
