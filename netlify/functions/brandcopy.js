exports.handler = async function(event) {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' };
  try {
    const { brandName, industry, pricePoint, audience, product, benefits, tones, examples, phrases, copyType, instructions } = JSON.parse(event.body);
    const key = process.env.OPENAI_API_KEY;

    const brandVoice = examples?.filter(e => e).join('\n\n---\n\n') || '';

    const prompt = `You are a professional social media copywriter specialising in TikTok, Instagram Reels and Facebook Ads.

BRAND PROFILE:
Brand: ${brandName || 'the brand'}
Industry: ${industry || 'general'}
Price Point: ${pricePoint || 'mid-range'}
Target Audience: ${audience}
Product: ${product}
Key Benefits: ${benefits || 'not specified'}
Brand Tone: ${tones?.join(', ') || 'not specified'}
Signature Phrases: ${phrases || 'none specified'}

${brandVoice ? `BRAND VOICE EXAMPLES (match this style exactly):\n${brandVoice}\n` : ''}

TASK: Generate 3 variations of ${copyType} copy for this brand.
${instructions ? `Special Instructions: ${instructions}` : ''}

Rules:
- Sound exactly like the brand voice examples above
- Maximum 50 words per piece (must fit in 5-8 seconds spoken)
- Each variation must be distinctly different
- Natural, authentic, not salesy

Return ONLY valid JSON:
{
  "copies": [
    { "text": "copy here", "hook": "opening hook type" },
    { "text": "copy here", "hook": "opening hook type" },
    { "text": "copy here", "hook": "opening hook type" }
  ]
}`;

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages: [{ role: 'user', content: prompt }], max_tokens: 800 })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'OpenAI error');
    const raw = data.choices[0].message.content.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(raw);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify(parsed)
    };
  } catch(err) {
    return { statusCode: 500, headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ error: err.message }) };
  }
};
