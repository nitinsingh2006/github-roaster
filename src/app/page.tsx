"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Flame } from "lucide-react";

const LANGUAGES = [
  { id: "english", label: "English" },
  { id: "hinglish", label: "Hinglish" },
  { id: "hindi", label: "Hindi" },
  { id: "bhojpuri", label: "Bhojpuri" },
  { id: "punjabi", label: "Punjabi" },
];

export default function Home() {
  const [username, setUsername] = useState("");
  const [lang, setLang] = useState("hinglish");
  const router = useRouter();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (username.trim()) {
      router.push(
        `/roast/${encodeURIComponent(username.trim())}?lang=${lang}`
      );
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-gradient-to-b from-black via-zinc-950 to-black">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-lg mx-auto text-center space-y-10">
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Flame className="w-10 h-10 text-orange-500" />
            <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight">
              <span className="text-white">GitHub</span>{" "}
              <span className="text-orange-500">Roast</span>
            </h1>
          </div>
          <p className="text-zinc-400 text-lg sm:text-xl">
            Kisi bhi <span className="text-orange-400 font-semibold">GitHub</span>{" "}
            profile ka <span className="text-green-400 font-semibold">savage</span>{" "}
            roast karo, bilkul <span className="italic">Hinglish</span> mein!
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
            <Input
              placeholder="Kiska roast karna hai? (e.g. kohli)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="pl-12 h-14 text-lg bg-zinc-900/80 border-zinc-800 text-white placeholder:text-zinc-600 focus-visible:ring-orange-500 focus-visible:border-orange-500 rounded-xl"
            />
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLang(l.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  lang === l.id
                    ? "bg-orange-600 text-white shadow-lg shadow-orange-600/25"
                    : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:border-zinc-600 hover:text-zinc-300"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <Button
            type="submit"
            disabled={!username.trim()}
            size="lg"
            className="w-full h-14 text-lg font-bold bg-orange-600 hover:bg-orange-500 text-white rounded-xl transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Flame className="w-5 h-5 mr-2" />
            Roast karo!
          </Button>
        </form>

        <p className="text-zinc-600 text-sm">
          No login required. Bas username dalo aur maza lo.
        </p>
      </div>
    </div>
  );
}
