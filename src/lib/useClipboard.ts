import { useEffect, useRef, useState } from 'react';
import { writeClipboard } from './clipboard';

export function useClipboard() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copyError, setCopyError] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const copy = async (text: string, id: string) => {
    setCopyError('');
    setCopiedId(null);
    if (timer.current) clearTimeout(timer.current);
    try {
      await writeClipboard(text, navigator.clipboard);
      setCopiedId(id);
      timer.current = setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setCopyError('Could not copy. Check clipboard permission and try again.');
    }
  };
  return { copiedId, copyError, copy };
}
