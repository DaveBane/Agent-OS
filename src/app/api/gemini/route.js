import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const { history, systemInstruction, model = 'gemini-2.5-flash-preview-09-2025' } = await request.json();
        const apiKey = process.env.GEMINI_API_KEY;

        if (!history || !Array.isArray(history)) {
            return NextResponse.json({ error: 'History array is required' }, { status: 400 });
        }

        if (!apiKey) {
            return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 });
        }

        const payload = {
            contents: history,
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 8192,
            }
        };

        if (systemInstruction) {
            payload.system_instruction = {
                parts: [{ text: systemInstruction }]
            };
        }

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            }
        );

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error.message);
        }

        let code = data.candidates[0].content.parts[0].text;

        // Clean up markdown if present
        code = code.replace(/```html/g, '').replace(/```/g, '');

        return NextResponse.json({ code });
    } catch (error) {
        console.error('Gemini API Error:', error);
        return NextResponse.json({ error: 'Failed to generate code' }, { status: 500 });
    }
}
