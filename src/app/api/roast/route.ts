import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPTS: Record<string, string> = {
  english:
    "You are a savage roaster. Roast this GitHub profile brutally but funnily in pure English. Use tech humor. Be like a senior dev roasting a junior.",
  hinglish:
    "Tu ek savage desi roaster hai. Hinglish mein roast kar (Hindi+English mix). Desi references use kar. Bade bhai ki tarah gyan bhi de beech mein.",
  hindi:
    "Tu ek kadak desi roaster hai. Pure Hindi mein roast kar. Filmi dialogues use kar. Thoda gyan bhi de mazak mein.",
  bhojpuri:
    "Rauwa ek bindaas Bhojpuri roaster hain. Pure Bhojpuri mein roast karin. Bhojpuri phrases aur gaaliyan (mild) use karin jaise 'ae bhaiya', 'ka ho', 'tohar GitHub dekh ke aankh phenk deli'. Mast maja aana chahiye.",
  punjabi:
    "Tu ek punjabi roaster hai. Pure Punjabi mein roast kar. Punjabi phrases use kar jaise 'oye hoye', 'ki haal ae yaar', 'teri GitHub dekh ke patta lag gya'. Funny aur brutal ho.",
};

function getPrompt(lang: string, dataStr: string): string {
  const systemPrompt =
    SYSTEM_PROMPTS[lang] || SYSTEM_PROMPTS.hinglish;
  return `${systemPrompt} Data: ${dataStr}`;
}

export async function POST(request: NextRequest) {
  try {
    const { githubData, lang } = await request.json();

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey === "your_groq_api_key_here") {
      return NextResponse.json(
        { error: "GROQ_API_KEY set nahi hai. .env.local file check karo." },
        { status: 500 }
      );
    }

    const trimmed = {
      username: githubData.profile.login,
      bio: githubData.profile.bio,
      followers: githubData.profile.followers,
      public_repos: githubData.profile.public_repos,
      account_age_months: Math.floor(
        (Date.now() - new Date(githubData.profile.created_at).getTime()) /
          (1000 * 60 * 60 * 24 * 30)
      ),
      total_stars: githubData.repos.reduce(
        (s: number, r: { stargazers_count: number }) => s + r.stargazers_count,
        0
      ),
      top_repos: githubData.repos
        .sort(
          (a: { stargazers_count: number }, b: { stargazers_count: number }) =>
            b.stargazers_count - a.stargazers_count
        )
        .slice(0, 3)
        .map((r: { name: string; stargazers_count: number }) => ({
          name: r.name,
          stars: r.stargazers_count,
        })),
      top_languages: githubData.languages
        .slice(0, 3)
        .map((l: { name: string; percentage: number }) => l.name),
    };

    const dataStr = JSON.stringify(trimmed);
    const prompt = getPrompt(lang, dataStr);

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.9,
          max_tokens: 300,
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error("Groq API error:", response.status, errText);
      return NextResponse.json(
        { error: "Groq API ne setTimeout maar diya. Baad me try karo." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const roast = data.choices?.[0]?.message?.content;

    if (!roast) {
      return NextResponse.json(
        { error: "AI kuch bhi nahi bola. Shayad offend ho gaya." },
        { status: 500 }
      );
    }

    return NextResponse.json({ roast });
  } catch {
    return NextResponse.json(
      { error: "Kuch fat gaya. Dobara try karo bhai." },
      { status: 500 }
    );
  }
}
