'use client';

import { useState } from 'react';
import { PenTool, Loader2, Copy, Check, RotateCcw, Sparkles } from 'lucide-react';

type ContentType = 'blog_post' | 'product_desc' | 'social_post' | 'email' | 'headline' | 'ad_copy';

const CONTENT_TYPES: { id: ContentType; label: string; placeholder: string }[] = [
  { id: 'blog_post', label: 'Статья для блога', placeholder: 'Тема статьи, ключевые моменты...' },
  { id: 'product_desc', label: 'Описание товара', placeholder: 'Название, характеристики, преимущества...' },
  { id: 'social_post', label: 'Пост в соцсети', placeholder: 'Тема, целевая аудитория, платформа...' },
  { id: 'email', label: 'Email-рассылка', placeholder: 'Тема письма, оффер, CTA...' },
  { id: 'headline', label: 'Заголовки', placeholder: 'Тема, ключевые слова...' },
  { id: 'ad_copy', label: 'Рекламный текст', placeholder: 'Продукт, УТП, целевая аудитория...' },
];

type Tone = 'professional' | 'casual' | 'creative' | 'formal';

export default function AiContentWriter() {
  const [contentType, setContentType] = useState<ContentType>('blog_post');
  const [prompt, setPrompt] = useState('');
  const [tone, setTone] = useState<Tone>('professional');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const currentType = CONTENT_TYPES.find(t => t.id === contentType)!;

  async function generate() {
    if (!prompt.trim()) return;
    setLoading(true);
    setError('');
    setResult('');

    try {
      const res = await fetch('/api/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), contentType, tone }),
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setResult(data.content || '');
    } catch {
      setError('Не удалось сгенерировать контент. Попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  }

  function copyResult() {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const tones: { id: Tone; label: string }[] = [
    { id: 'professional', label: 'Профессиональный' },
    { id: 'casual', label: 'Неформальный' },
    { id: 'creative', label: 'Креативный' },
    { id: 'formal', label: 'Официальный' },
  ];

  return (
    <div className="space-y-4">
      {/* Content type */}
      <div className="flex gap-2 flex-wrap">
        {CONTENT_TYPES.map(ct => (
          <button key={ct.id} onClick={() => setContentType(ct.id)}
            className="px-3 py-2 rounded-xl text-xs font-medium border transition-all"
            style={{
              borderColor: contentType === ct.id ? '#6d5cff' : '#6d5cff40',
              background: contentType === ct.id ? '#6d5cff10' : 'transparent',
              color: contentType === ct.id ? '#6d5cff' : '#fafafa70',
            }}>
            {ct.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <textarea
        value={prompt}
        onChange={e => setPrompt(e.target.value)}
        placeholder={currentType.placeholder}
        rows={4}
        className="w-full px-4 py-3 rounded-xl border text-sm resize-none"
        style={{ borderColor: '#6d5cff40', background: '#09090b', color: '#fafafa' }}
      />

      {/* Tone + generate */}
      <div className="flex items-center gap-3 flex-wrap">
        <div>
          <label className="text-xs font-medium mb-1 block" style={{ color: '#fafafa70' }}>Тон</label>
          <div className="flex gap-1 border rounded-xl p-1" style={{ borderColor: '#6d5cff40' }}>
            {tones.map(t_tone => (
              <button key={t_tone.id} onClick={() => setTone(t_tone.id)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: tone === t_tone.id ? '#6d5cff' : 'transparent',
                  color: tone === t_tone.id ? '#fff' : '#fafafa70',
                }}>
                {t_tone.label}
              </button>
            ))}
          </div>
        </div>

        <button onClick={generate} disabled={loading || !prompt.trim()}
          className="px-6 py-2.5 rounded-xl text-white font-medium text-sm flex items-center gap-2 disabled:opacity-50 self-end"
          style={{ background: 'linear-gradient(135deg, #6d5cff, #a78bfa)' }}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <PenTool className="w-4 h-4" />}
          {loading ? 'Генерация...' : 'Сгенерировать'}
        </button>
      </div>

      {error && <p className="text-sm" style={{ color: '#ef4444' }}>{error}</p>}

      {result && (
        <div className="rounded-xl border p-5" style={{ borderColor: '#6d5cff', background: '#6d5cff10' }}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: '#6d5cff' }} />
              <span className="text-sm font-semibold" style={{ color: '#fafafa' }}>Результат</span>
            </div>
            <div className="flex gap-2">
              <button onClick={copyResult} className="p-1.5 rounded-lg border flex items-center gap-1 text-xs"
                style={{ borderColor: '#6d5cff40', color: '#fafafa70' }}>
                {copied ? <Check className="w-3.5 h-3.5" style={{ color: '#22c55e' }} /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Скопировано' : 'Копировать'}
              </button>
              <button onClick={generate} disabled={loading}
                className="p-1.5 rounded-lg border" style={{ borderColor: '#6d5cff40', color: '#fafafa50' }}>
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: '#fafafa' }}>
            {result}
          </div>
        </div>
      )}
    </div>
  );
}
