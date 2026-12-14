import React, { useRef, useState } from 'react';
import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Sparkles, Loader2, Bookmark } from 'lucide-react';
import { readGeneratedCopy } from '../lib/generation';

type GeneratedCopy = { prompt: string; format: string; content: string };

export default function CopyGenerator() {
  const [prompt, setPrompt] = useState('');
  const [format, setFormat] = useState('Instagram Caption');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<GeneratedCopy | null>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const generating = useRef(false);
  const savePending = useRef(false);

  const handleGenerate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!prompt.trim() || generating.current || savePending.current) return;
    const input = { prompt: prompt.trim(), format };
    generating.current = true;
    setLoading(true); setOutput(null); setSaved(false); setError('');
    try {
      const response = await fetch('/api/generate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
      });
      const content = await readGeneratedCopy(response);
      setOutput({ ...input, content });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not generate copy. Please try again.');
    } finally { generating.current = false; setLoading(false); }
  };

  const handleSave = async () => {
    if (!output || saved || savePending.current) return;
    if (!db) { setError('Cloud history is not configured for this deployment.'); return; }
    savePending.current = true; setSaving(true); setError('');
    try {
      // Keep the original generation context even if the draft fields were edited later.
      await addDoc(collection(db, 'marketing_copy'), { ...output, createdAt: serverTimestamp() });
      setSaved(true);
    } catch { setError('Could not save this variant. Please try again.'); }
    finally { savePending.current = false; setSaving(false); }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full">
      <h2 className="text-xl font-bold text-slate-800 mb-1 flex items-center gap-2"><Sparkles className="w-5 h-5 text-orange-500" /> Phoenix AI Copywriter</h2>
      <p className="text-sm text-slate-500 mb-6">Generate kiln-tempered brand copy variants</p>
      <form onSubmit={handleGenerate} className="space-y-4">
        <div>
          <label htmlFor="copy-format" className="block text-sm font-semibold text-slate-600 mb-2">Asset Destination</label>
          <select id="copy-format" value={format} onChange={e => setFormat(e.target.value)} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm">
            <option>Instagram Caption</option><option>Email Subject Line</option><option>Studio Event Headline</option><option>SMS Text Blast</option>
          </select>
        </div>
        <div>
          <label htmlFor="copy-prompt" className="block text-sm font-semibold text-slate-600 mb-2">Campaign Topic</label>
          <textarea id="copy-prompt" value={prompt} onChange={e => setPrompt(e.target.value)} maxLength={5000} required placeholder="e.g., Weekend masterclass on porcelain throw techniques..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-base h-28 text-slate-700" />
        </div>
        <button type="submit" disabled={loading || saving || !prompt.trim()} className="w-full bg-slate-900 text-white font-medium p-3 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50">
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</> : 'Ignite Engine'}
        </button>
      </form>
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      {output && <div className="mt-6 pt-6 border-t border-slate-100">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
          <span className="text-sm font-semibold text-orange-700">Output Variant</span>
          <button onClick={handleSave} disabled={saving || saved || !db} className="text-sm font-medium flex items-center gap-1.5 p-2 rounded bg-slate-100 disabled:opacity-50">
            <Bookmark className="w-4 h-4" /> {saved ? 'Saved to Cloud' : saving ? 'Saving…' : 'Save Copy'}
          </button>
        </div>
        <p className="text-sm text-slate-500 mb-2">{output.format} · {output.prompt}</p>
        <div className="bg-slate-900 text-slate-100 p-4 rounded-xl text-sm whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">{output.content}</div>
        {saved && <p role="status" className="mt-2 text-sm text-green-700">Saved to cloud history.</p>}
      </div>}
    </div>
  );
}
