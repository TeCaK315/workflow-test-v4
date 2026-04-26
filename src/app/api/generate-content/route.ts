import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { prompt, contentType = 'blog_post', tone = 'professional' } = await req.json();
    if (!prompt) return NextResponse.json({ error: 'No prompt' }, { status: 400 });

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'API key not configured' }, { status: 500 });

    const typeInstructions: Record<string, string> = {
      blog_post: 'Write a blog post (800-1200 words) with a catchy title, introduction, main sections, and conclusion.',
      product_desc: 'Write a compelling product description with features, benefits, and a call to action.',
      social_post: 'Write an engaging social media post optimized for engagement. Include hashtags.',
      email: 'Write a professional email with subject line, body, and call to action.',
      headline: 'Generate 10 different catchy headlines/titles. Number them.',
      ad_copy: 'Write advertising copy with headline, body text, and call to action. Keep it punchy.',
    };

    const toneInstructions: Record<string, string> = {
      professional: 'Use a professional, business-appropriate tone.',
      casual: 'Use a casual, friendly, conversational tone.',
      creative: 'Use a creative, unique, attention-grabbing style.',
      formal: 'Use a formal, authoritative tone.',
    };

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are an expert content writer. ${typeInstructions[contentType] || typeInstructions.blog_post} ${toneInstructions[tone] || toneInstructions.professional} Write in the same language as the user's prompt.`,
          },
          { role: 'user', content: prompt.slice(0, 4000) },
        ],
        temperature: 0.7,
      }),
    });

    if (!res.ok) return NextResponse.json({ error: 'Generation failed' }, { status: 502 });

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || '';
    return NextResponse.json({ content });
  } catch {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
