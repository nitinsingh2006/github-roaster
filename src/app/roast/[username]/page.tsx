"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { GitHubData } from "@/lib/github";
import {
  Flame,
  ArrowLeft,
  RefreshCw,
  Star,
  GitFork,
  Users,
  Calendar,
  Code2,
  AlertCircle,
  BookOpen,
  Volume2,
  VolumeX,
} from "lucide-react";
import Image from "next/image";

const LOADING_MESSAGES = [
  "Khod raha hoon tera GitHub...",
  "Profile scan kar raha hu...",
  "Teri commits check kar raha hu...",
  "Tera code padh ke hasi aa rahi hai...",
  "Teri repositories gin raha hu...",
  "Star count dekh ke同情 kar raha hu...",
  "Teri languages analyse kar raha hu...",
  "AI ko bol raha hu zyada savage mat bolna...",
  "Teri bio padh ke gaali aa rahi hai...",
  "Preparing the roast, beta...",
];

const LANG_LABELS: Record<string, string> = {
  english: "English",
  hinglish: "Hinglish",
  hindi: "Hindi",
  bhojpuri: "Bhojpuri",
  punjabi: "Punjabi",
};

export default function RoastPage({
  params,
}: {
  params: { username: string };
}) {
  const { username } = params;
  const searchParams = useSearchParams();
  const lang = searchParams.get("lang") || "hinglish";

  const [loading, setLoading] = useState(true);
  const [roasting, setRoasting] = useState(false);
  const [roast, setRoast] = useState<string | null>(null);
  const [data, setData] = useState<GitHubData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingMsgIndex((i) => (i + 1) % LOADING_MESSAGES.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchRoast() {
      setLoading(true);
      setError(null);
      setRoast(null);
      setData(null);

      try {
        const res = await fetch(`/api/github/${encodeURIComponent(username)}`);
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Kuch gadbad ho gayi.");
        }
        const githubData: GitHubData = await res.json();
        if (cancelled) return;
        setData(githubData);

        setLoading(false);
        setRoasting(true);

        const roastRes = await fetch("/api/roast", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ githubData, lang }),
        });

        if (cancelled) return;

        if (!roastRes.ok) {
          const err = await roastRes.json();
          throw new Error(err.error || "Roast generate nahi ho paya.");
        }

        const roastData = await roastRes.json();
        setRoast(roastData.roast);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Kuch fat gaya.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRoasting(false);
        }
      }
    }

    fetchRoast();

    return () => {
      cancelled = true;
    };
  }, [username, lang, retryCount]);

  const LANG_CODES: Record<string, string> = {
    english: "en-US",
    hinglish: "hi-IN",
    hindi: "hi-IN",
    bhojpuri: "hi-IN",
    punjabi: "pa-IN",
  };

  const langCode = LANG_CODES[lang] || "hi-IN";

  function speakRoast() {
    if (!roast) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(roast);
    utterance.lang = langCode;
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const shareText = roast
    ? `🔥 GitHub Roast by @${username}:\n\n"${roast.slice(0, 200)}..."\n\nApna roast karane ke liye: github-roast.vercel.app`
    : "";

  if (error) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4">
        <div className="text-center space-y-6 max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
          <h1 className="text-2xl font-bold text-white">Oops!</h1>
          <p className="text-zinc-400">{error}</p>
          <div className="flex gap-3 justify-center">
            <Button
              variant="outline"
              onClick={() => setRetryCount((c) => c + 1)}
              className="border-zinc-700 text-zinc-300 hover:bg-zinc-900"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Dobara try kar
            </Button>
            <Link href="/">
              <Button className="bg-orange-600 hover:bg-orange-500 text-white">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Wapas jaa
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading || roasting) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4">
        <div className="text-center space-y-6">
          {roasting ? (
            <Flame className="w-16 h-16 text-orange-500 mx-auto animate-bounce" />
          ) : (
            <div className="relative">
              <svg className="w-16 h-16 text-zinc-700 mx-auto" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
              <div className="absolute inset-0 border-t-2 border-orange-500 rounded-full animate-spin" />
            </div>
          )}
          <p className="text-xl font-semibold text-zinc-300">
            {roasting
              ? "AI ko roast pak raha hai..."
              : LOADING_MESSAGES[loadingMsgIndex]}
          </p>
          <div className="w-48 h-1.5 bg-zinc-800 rounded-full mx-auto overflow-hidden">
            <div
              className={`h-full rounded-full ${roasting ? "bg-orange-500" : "bg-green-500"}`}
              style={{
                animation: "progress 2s ease-in-out infinite",
                width: "40%",
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (!roast || !data) return null;

  const monthsOld = Math.floor(
    (Date.now() - new Date(data.profile.created_at).getTime()) /
      (1000 * 60 * 60 * 24 * 30)
  );
  const totalStars = data.repos.reduce(
    (sum, r) => sum + r.stargazers_count,
    0
  );
  const totalForks = data.repos.reduce((sum, r) => sum + r.forks_count, 0);

  return (
    <div className="min-h-screen bg-black py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Button
              variant="ghost"
              className="text-zinc-400 hover:text-white hover:bg-zinc-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Wapas
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="text-orange-500 font-bold">GitHub Roast</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Image
              src={data.profile.avatar_url}
              alt={data.profile.login}
              width={64}
              height={64}
              className="rounded-full border-2 border-zinc-800"
            />
            <div>
              <h1 className="text-2xl font-bold text-white">
                @{data.profile.login}
              </h1>
              {data.profile.name && (
                <p className="text-zinc-400">{data.profile.name}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge
              variant="outline"
              className="border-zinc-800 text-zinc-400 gap-1"
            >
              <Users className="w-3 h-3" />
              {data.profile.followers} followers
            </Badge>
            <Badge
              variant="outline"
              className="border-zinc-800 text-zinc-400 gap-1"
            >
              <BookOpen className="w-3 h-3" />
              {data.profile.public_repos} repos
            </Badge>
            <Badge
              variant="outline"
              className="border-zinc-800 text-zinc-400 gap-1"
            >
              <Star className="w-3 h-3" />
              {totalStars} stars
            </Badge>
            <Badge
              variant="outline"
              className="border-zinc-800 text-zinc-400 gap-1"
            >
              <GitFork className="w-3 h-3" />
              {totalForks} forks
            </Badge>
            <Badge
              variant="outline"
              className="border-zinc-800 text-zinc-400 gap-1"
            >
              <Calendar className="w-3 h-3" />
              {monthsOld} months old
            </Badge>
            {LANG_LABELS[lang] && (
              <Badge className="bg-orange-600/20 text-orange-400 border-orange-600/30 gap-1">
                <Flame className="w-3 h-3" />
                {LANG_LABELS[lang]}
              </Badge>
            )}
          </div>

          {data.profile.bio && (
            <p className="text-zinc-500 italic text-sm">
              &ldquo;{data.profile.bio}&rdquo;
            </p>
          )}
        </div>

        <Card className="bg-zinc-900/80 border-zinc-800">
          <CardContent className="p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-4">
              <Flame className="w-6 h-6 text-orange-500" />
              <h2 className="text-xl font-bold text-orange-500">
                Savage Roast
              </h2>
            </div>
            <p className="text-zinc-200 text-base sm:text-lg leading-relaxed whitespace-pre-wrap">
              {roast}
            </p>
          </CardContent>
        </Card>

        <Button
          onClick={speakRoast}
          className={`w-full h-12 text-base font-semibold rounded-xl transition-all duration-200 ${
            speaking
              ? "bg-orange-600 hover:bg-orange-500 text-white"
              : "bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800"
          }`}
        >
          {speaking ? (
            <>
              <VolumeX className="w-5 h-5 mr-2" />
              Band Kar
            </>
          ) : (
            <>
              <Volume2 className="w-5 h-5 mr-2" />
              Suno Roast
            </>
          )}
        </Button>

        {data.languages.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-2">
              <Code2 className="w-4 h-4" />
              Top Languages
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.languages.map((lang) => (
                <Badge
                  key={lang.name}
                  className="bg-zinc-900 text-green-400 border-green-900/50"
                >
                  {lang.name} {lang.percentage}%
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={() => setRetryCount((c) => c + 1)}
            variant="outline"
            className="flex-1 border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:text-white"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Roast Again
          </Button>
          <Button
            onClick={() => {
              window.open(
                `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`,
                "_blank"
              );
            }}
            className="flex-1 bg-sky-600 hover:bg-sky-500 text-white"
          >
            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            Share on X / Twitter
          </Button>
        </div>
      </div>
    </div>
  );
}
