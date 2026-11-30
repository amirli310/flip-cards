import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shuffle,
  Settings,
  RotateCcw,
  CheckCircle,
  XCircle,
  Sparkles,
  Languages,
  ChevronDown,
  Volume2,
  BookOpen,
  Zap,
  Trash2,
  Shield,
  Save,
} from "lucide-react";

interface WordCard {
  id: string;
  source: string;
  target: string;
  pronunciation?: string;
  example?: string;
  flipped: boolean;
  learned: boolean | null;
}

interface SavedSession {
  cards: WordCard[];
  sourceLang: string;
  targetLang: string;
  topic: string;
  difficulty: string;
  score: { learned: number; notLearned: number };
  savedAt: string;
}

const LANGUAGES = [
  { code: "persian", name: "Persian (فارسی)", flag: "🇮🇷" },
  { code: "german", name: "German (Deutsch)", flag: "🇩🇪" },
  { code: "english", name: "English", flag: "🇬🇧" },
  { code: "french", name: "French (Français)", flag: "🇫🇷" },
  { code: "spanish", name: "Spanish (Español)", flag: "🇪🇸" },
  { code: "italian", name: "Italian (Italiano)", flag: "🇮🇹" },
  { code: "portuguese", name: "Portuguese (Português)", flag: "🇵🇹" },
  { code: "russian", name: "Russian (Русский)", flag: "🇷🇺" },
  { code: "arabic", name: "Arabic (العربية)", flag: "🇸🇦" },
  { code: "turkish", name: "Turkish (Türkçe)", flag: "🇹🇷" },
  { code: "japanese", name: "Japanese (日本語)", flag: "🇯🇵" },
  { code: "korean", name: "Korean (한국어)", flag: "🇰🇷" },
  { code: "chinese", name: "Chinese (中文)", flag: "🇨🇳" },
  { code: "hindi", name: "Hindi (हिन्दी)", flag: "🇮🇳" },
  { code: "dutch", name: "Dutch (Nederlands)", flag: "🇳🇱" },
  { code: "swedish", name: "Swedish (Svenska)", flag: "🇸🇪" },
  { code: "polish", name: "Polish (Polski)", flag: "🇵🇱" },
  { code: "greek", name: "Greek (Ελληνικά)", flag: "🇬🇷" },
  { code: "hebrew", name: "Hebrew (עברית)", flag: "🇮🇱" },
  { code: "thai", name: "Thai (ภาษาไทย)", flag: "🇹🇭" },
];

const TOPICS = [
  "everyday conversation",
  "food and drinks",
  "travel",
  "business",
  "emotions",
  "nature",
  "technology",
  "family",
  "health",
  "education",
  "shopping",
  "sports",
  "weather",
  "animals",
  "colors and shapes",
  "numbers and time",
];

// LocalStorage keys
const STORAGE_KEYS = {
  API_KEY: "wordflip_api_key",
  SESSION: "wordflip_session",
  SETTINGS: "wordflip_settings",
  SAVED_CARDS: "wordflip_saved_cards",
};

function App() {
  // Load saved state from localStorage
  const loadSavedSession = (): SavedSession | null => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SESSION);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to load saved session:", e);
    }
    return null;
  };

  const loadSavedSettings = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to load saved settings:", e);
    }
    return null;
  };

  const savedSession = loadSavedSession();
  const savedSettings = loadSavedSettings();

  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEYS.API_KEY) || "");
  const [showSetup, setShowSetup] = useState(!localStorage.getItem(STORAGE_KEYS.API_KEY));
  const [setupKeyInput, setSetupKeyInput] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [sourceLang, setSourceLang] = useState(savedSettings?.sourceLang || "persian");
  const [targetLang, setTargetLang] = useState(savedSettings?.targetLang || "german");
  const [topic, setTopic] = useState(savedSettings?.topic || "everyday conversation");
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced">(
    (savedSettings?.difficulty as "beginner" | "intermediate" | "advanced") || "beginner"
  );
  const [cards, setCards] = useState<WordCard[]>(savedSession?.cards || []);
  const [savedCards, setSavedCards] = useState<WordCard[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.SAVED_CARDS) || "[]");
    } catch {
      return [];
    }
  });
  const [activeView, setActiveView] = useState<"study" | "saved">("study");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(savedSession?.score || { learned: 0, notLearned: 0 });
  const [showChangeKey, setShowChangeKey] = useState(false);
  const [newKeyInput, setNewKeyInput] = useState("");

  const sourceLangObj = LANGUAGES.find((l) => l.code === sourceLang)!;
  const targetLangObj = LANGUAGES.find((l) => l.code === targetLang)!;

  // Save session to localStorage whenever cards or score change
  useEffect(() => {
    if (cards.length > 0) {
      const session: SavedSession = {
        cards,
        sourceLang,
        targetLang,
        topic,
        difficulty,
        score,
        savedAt: new Date().toISOString(),
      };
      try {
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
      } catch (e) {
        console.error("Failed to save session:", e);
      }
    }
  }, [cards, score, sourceLang, targetLang, topic, difficulty]);

  // Keep saved flashcards between visits
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED_CARDS, JSON.stringify(savedCards));
    } catch (e) {
      console.error("Failed to save flashcards:", e);
    }
  }, [savedCards]);

  // Save settings to localStorage
  useEffect(() => {
    const settings = { sourceLang, targetLang, topic, difficulty };
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error("Failed to save settings:", e);
    }
  }, [sourceLang, targetLang, topic, difficulty]);

  const completeSetup = () => {
    if (!setupKeyInput.trim()) return;
    setApiKey(setupKeyInput.trim());
    localStorage.setItem(STORAGE_KEYS.API_KEY, setupKeyInput.trim());
    setShowSetup(false);
    setSetupKeyInput("");
  };

  const changeApiKey = () => {
    if (!newKeyInput.trim()) return;
    setApiKey(newKeyInput.trim());
    localStorage.setItem(STORAGE_KEYS.API_KEY, newKeyInput.trim());
    setShowChangeKey(false);
    setNewKeyInput("");
  };

  const generateCards = useCallback(async () => {
    if (!apiKey.trim()) {
      setShowSetup(true);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const prompt = `Generate exactly 8 word/phrase pairs for language learning.
Source language: ${sourceLangObj.name}
Target language: ${targetLangObj.name}
Topic: ${topic}
Difficulty: ${difficulty}

Return ONLY a valid JSON array with this exact structure, no other text:
[
  {
    "source": "word in ${sourceLangObj.name}",
    "target": "translation in ${targetLangObj.name}",
    "pronunciation": "phonetic pronunciation of the source word",
    "example": "a short example sentence using the word in ${targetLangObj.name} with its translation"
  }
]

Rules:
- Use common, practical words appropriate for ${difficulty} level
- Words should be useful for ${topic} context
- Include natural, everyday vocabulary
- Make sure the JSON is valid and parseable`;

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": window.location.origin,
          "X-Title": "WordFlip Language Game",
        },
        body: JSON.stringify({
          model: "openrouter/free",
          messages: [
            {
              role: "system",
              content:
                "You are a language learning assistant. You generate word pairs for flashcard-based learning. Always respond with valid JSON only, no markdown formatting or extra text.",
            },
            { role: "user", content: prompt },
          ],
          temperature: 0.9,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(
          errData?.error?.message || `API request failed with status ${response.status}`
        );
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || "";

      // Parse JSON from the response - handle potential markdown wrapping
      let jsonStr = content;
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        jsonStr = jsonMatch[0];
      }

      const parsed = JSON.parse(jsonStr);

      const newCards: WordCard[] = parsed.map(
        (item: { source: string; target: string; pronunciation?: string; example?: string }, index: number) => ({
          id: `card-${Date.now()}-${index}`,
          source: item.source,
          target: item.target,
          pronunciation: item.pronunciation || "",
          example: item.example || "",
          flipped: false,
          learned: null,
        })
      );

      setCards(newCards);
      setCurrentIndex(0);
      setScore({ learned: 0, notLearned: 0 });
    } catch (err: any) {
      console.error("Error generating cards:", err);
      if (err.message?.includes("JSON")) {
        setError("Failed to parse the AI response. Please try again.");
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, [apiKey, sourceLang, targetLang, topic, difficulty, sourceLangObj, targetLangObj]);

  const flipCard = (id: string) => {
    setCards((prev) =>
      prev.map((card) => (card.id === id ? { ...card, flipped: !card.flipped } : card))
    );
  };

  const saveCard = (card: WordCard) => {
    setSavedCards((prev) => prev.some((item) => item.id === card.id) ? prev : [...prev, { ...card, flipped: false }]);
  };

  const removeSavedCard = (id: string) => {
    setSavedCards((prev) => prev.filter((card) => card.id !== id));
  };

  const markCard = (id: string, learned: boolean) => {
    setCards((prev) =>
      prev.map((card) => (card.id === id ? { ...card, learned } : card))
    );
    setScore((prev) => ({
      learned: prev.learned + (learned ? 1 : 0),
      notLearned: prev.notLearned + (learned ? 0 : 1),
    }));

    // Move to next card
    const unreviewedIndex = cards.findIndex(
      (c, i) => i > cards.findIndex((x) => x.id === id) && c.learned === null
    );
    if (unreviewedIndex !== -1) {
      setCurrentIndex(unreviewedIndex);
    }
  };

  const speak = (text: string, lang: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      const langMap: Record<string, string> = {
        persian: "fa-IR",
        german: "de-DE",
        english: "en-US",
        french: "fr-FR",
        spanish: "es-ES",
        italian: "it-IT",
        portuguese: "pt-PT",
        russian: "ru-RU",
        arabic: "ar-SA",
        turkish: "tr-TR",
        japanese: "ja-JP",
        korean: "ko-KR",
        chinese: "zh-CN",
        hindi: "hi-IN",
        dutch: "nl-NL",
        swedish: "sv-SE",
        polish: "pl-PL",
        greek: "el-GR",
        hebrew: "he-IL",
        thai: "th-TH",
      };
      utterance.lang = langMap[lang] || "en-US";
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  const allReviewed = cards.length > 0 && cards.every((c) => c.learned !== null);

  const resetGame = () => {
    setCards([]);
    setCurrentIndex(0);
    setScore({ learned: 0, notLearned: 0 });
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  };

  const clearAllData = () => {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.SAVED_CARDS);
    setSavedCards([]);
    setCards([]);
    setScore({ learned: 0, notLearned: 0 });
    setSourceLang("persian");
    setTargetLang("german");
    setTopic("everyday conversation");
    setDifficulty("beginner");
  };

  // ==================== FIRST TIME SETUP SCREEN ====================
  if (showSetup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 text-white flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full"
        >
          <div className="text-center mb-8">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              className="inline-block mb-4"
            >
              <BookOpen className="w-16 h-16 text-purple-400" />
            </motion.div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
              Welcome to WordFlip
            </h1>
            <p className="text-gray-400">
              AI-powered flashcard game for learning new languages
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Shield className="w-4 h-4 text-green-400" />
              <span>Your key is stored locally and never sent anywhere except OpenRouter</span>
            </div>

            <div>
              <label className="text-sm text-gray-300 mb-2 block">
                Enter your OpenRouter API Key
              </label>
              <input
                type="password"
                value={setupKeyInput}
                onChange={(e) => setSetupKeyInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && completeSetup()}
                placeholder="sk-or-v1-..."
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500 text-white placeholder-gray-500"
                autoFocus
              />
            </div>

            <button
              onClick={completeSetup}
              disabled={!setupKeyInput.trim()}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg font-semibold shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              Get Started
            </button>

            <a
              href="https://openrouter.ai/keys"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center text-sm text-purple-400 hover:text-purple-300 underline"
            >
              Don't have a key? Get one at openrouter.ai →
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  // ==================== MAIN APP ====================
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 text-white">
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-md bg-white/5">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <BookOpen className="w-8 h-8 text-purple-400" />
            </motion.div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              WordFlip
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveView(activeView === "saved" ? "study" : "saved")}
              className={`px-3 py-2 rounded-lg text-sm transition-colors ${activeView === "saved" ? "bg-purple-600 text-white" : "bg-white/10 hover:bg-white/20 text-gray-300"}`}
            >
              <Save className="w-4 h-4 inline mr-1" /> Saved ({savedCards.length})
            </button>
            {/* API status indicator */}
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-green-400">API Connected</span>
            </div>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <Settings className="w-6 h-6 text-gray-300" />
            </button>
          </div>
        </div>
      </header>

      {/* Settings Panel - NO API KEY VISIBLE */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-b border-white/10"
          >
            <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
              {/* Language Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400 mb-1 flex items-center gap-2">
                    <Languages className="w-4 h-4" /> From (Source Language)
                  </label>
                  <div className="relative">
                    <select
                      value={sourceLang}
                      onChange={(e) => setSourceLang(e.target.value)}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500 text-white appearance-none cursor-pointer"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code} className="bg-slate-800">
                          {lang.flag} {lang.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1 flex items-center gap-2">
                    <Languages className="w-4 h-4" /> To (Target Language)
                  </label>
                  <div className="relative">
                    <select
                      value={targetLang}
                      onChange={(e) => setTargetLang(e.target.value)}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500 text-white appearance-none cursor-pointer"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code} className="bg-slate-800">
                          {lang.flag} {lang.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Topic & Difficulty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400 mb-1">📚 Topic</label>
                  <div className="relative">
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500 text-white appearance-none cursor-pointer"
                    >
                      {TOPICS.map((t) => (
                        <option key={t} value={t} className="bg-slate-800">
                          {t}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-400 mb-1">⚡ Difficulty</label>
                  <div className="flex gap-2">
                    {(["beginner", "intermediate", "advanced"] as const).map((d) => (
                      <button
                        key={d}
                        onClick={() => setDifficulty(d)}
                        className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          difficulty === d
                            ? "bg-purple-600 text-white"
                            : "bg-white/10 text-gray-300 hover:bg-white/20"
                        }`}
                      >
                        {d === "beginner" ? "🌱" : d === "intermediate" ? "🌿" : "🌳"}{" "}
                        {d.charAt(0).toUpperCase() + d.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Data Management */}
              <div className="border-t border-white/10 pt-4 flex flex-wrap gap-3 items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Save className="w-4 h-4" />
                  <span>Cards auto-saved to this device</span>
                </div>
                <div className="flex gap-2">
                  {/* Change API Key - hidden behind a toggle */}
                  {!showChangeKey ? (
                    <button
                      onClick={() => setShowChangeKey(true)}
                      className="px-3 py-1.5 text-xs bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-500 hover:text-gray-300 transition-colors"
                    >
                      Change API Key
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        type="password"
                        value={newKeyInput}
                        onChange={(e) => setNewKeyInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && changeApiKey()}
                        placeholder="New API key..."
                        className="px-3 py-1.5 text-sm bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500 text-white placeholder-gray-500 w-48"
                        autoFocus
                      />
                      <button
                        onClick={changeApiKey}
                        disabled={!newKeyInput.trim()}
                        className="px-3 py-1.5 text-xs bg-purple-600 hover:bg-purple-700 rounded-lg text-white disabled:opacity-50 transition-colors"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => {
                          setShowChangeKey(false);
                          setNewKeyInput("");
                        }}
                        className="px-3 py-1.5 text-xs bg-white/10 hover:bg-white/20 rounded-lg text-gray-400 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                  <button
                    onClick={clearAllData}
                    className="px-3 py-1.5 text-xs bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-lg text-red-400 hover:text-red-300 transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Clear All Data
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {activeView === "saved" ? (
          <section>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">Saved Flashcards</h2>
                <p className="text-gray-400 text-sm mt-1">{savedCards.length} cards saved on this device</p>
              </div>
              <button onClick={() => setActiveView("study")} className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm">Back to study</button>
            </div>
            {savedCards.length === 0 ? (
              <div className="text-center py-16 text-gray-400">No saved cards yet. Save a card while studying to see it here.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <AnimatePresence>
                  {savedCards.map((card, index) => (
                    <motion.div
                      key={card.id}
                      layout
                      initial={{ opacity: 0, y: 24, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -16, scale: 0.92 }}
                      transition={{ duration: 0.28, delay: index * 0.04 }}
                      whileHover={{ y: -4 }}
                      className="rounded-xl border border-white/15 bg-white/5 p-4"
                    >
                      <div className="flip-card-container">
                        <div
                          className={`flip-card-inner ${card.flipped ? "flipped" : ""}`}
                          onClick={() => setSavedCards((prev) => prev.map((item) => item.id === card.id ? { ...item, flipped: !item.flipped } : item))}
                        >
                          <div className="flip-card-face flip-card-front rounded-xl border-2 border-white/15 bg-white/5 text-center">
                            <span className="text-xs text-gray-500 mb-3 uppercase tracking-wider">WORD</span>
                            <span className="text-2xl font-bold">{card.source}</span>
                            {card.pronunciation && <span className="text-sm text-purple-300 italic mt-2">/{card.pronunciation}/</span>}
                            <span className="text-xs text-purple-300 mt-4">Tap to flip</span>
                          </div>
                          <div className="flip-card-face flip-card-back rounded-xl border-2 border-purple-500/40 bg-purple-900/30 text-center">
                            <span className="text-xs text-gray-500 mb-3 uppercase tracking-wider">TRANSLATION</span>
                            <span className="text-2xl font-bold">{card.target}</span>
                            {card.example && <span className="text-xs text-gray-300 mt-3">{card.example}</span>}
                            <span className="text-xs text-purple-300 mt-4">Tap to flip back</span>
                          </div>
                        </div>
                      </div>
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={() => removeSavedCard(card.id)}
                        className="mt-3 w-full px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-300 text-sm flex items-center justify-center gap-2 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" /> Remove
                      </motion.button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </section>
        ) : (
        <>
        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 flex items-center gap-3"
            >
              <XCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
              <button onClick={() => setError("")} className="ml-auto text-red-400 hover:text-red-300">
                ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* No Cards State */}
        {cards.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="text-7xl mb-6"
            >
              🃏
            </motion.div>
            <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Ready to Learn?
            </h2>
            <p className="text-gray-400 mb-2 text-lg">
              {sourceLangObj.flag} {sourceLangObj.name} → {targetLangObj.flag} {targetLangObj.name}
            </p>
            <p className="text-gray-500 mb-8">
              Topic: <span className="text-purple-300">{topic}</span> • Level:{" "}
              <span className="text-purple-300">{difficulty}</span>
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={generateCards}
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl text-lg font-semibold shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-shadow flex items-center gap-3 mx-auto"
            >
              <Sparkles className="w-5 h-5" />
              Generate Flashcards
            </motion.button>
          </motion.div>
        )}

        {/* Loading State */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 mx-auto mb-6 border-4 border-purple-500/30 border-t-purple-500 rounded-full"
            />
            <h3 className="text-xl font-semibold mb-2">Generating your flashcards...</h3>
            <p className="text-gray-400">
              AI is creating {sourceLangObj.flag} → {targetLangObj.flag} word pairs for you
            </p>
          </motion.div>
        )}

        {/* Cards Grid */}
        {cards.length > 0 && !loading && (
          <div>
            {/* Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">
                  Progress: {cards.filter((c) => c.learned !== null).length} / {cards.length} reviewed
                </span>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-green-400 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> {score.learned}
                  </span>
                  <span className="text-red-400 flex items-center gap-1">
                    <XCircle className="w-4 h-4" /> {score.notLearned}
                  </span>
                </div>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${(cards.filter((c) => c.learned !== null).length / cards.length) * 100}%`,
                  }}
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                />
              </div>
            </div>

            {/* Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {cards.map((card, index) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="flip-card-container">
                    <div
                      className={`flip-card-inner ${card.flipped ? "flipped" : ""}`}
                      onClick={() => flipCard(card.id)}
                    >
                      {/* Front - Source Language */}
                      <div
                        className={`flip-card-face flip-card-front rounded-xl p-5 flex flex-col items-center justify-center text-center border-2 ${
                          card.learned === true
                            ? "border-green-500/50 bg-green-900/20"
                            : card.learned === false
                            ? "border-red-500/50 bg-red-900/20"
                            : "border-white/20 bg-white/5 hover:border-purple-400/50"
                        }`}
                      >
                        <div className="text-xs text-gray-500 mb-3 uppercase tracking-wider">
                          {sourceLangObj.flag} {sourceLangObj.name.split(" ")[0]}
                        </div>
                        <div
                          className="text-2xl font-bold mb-2"
                          dir={
                            sourceLang === "persian" || sourceLang === "arabic" || sourceLang === "hebrew"
                              ? "rtl"
                              : "ltr"
                          }
                        >
                          {card.source}
                        </div>
                        {card.pronunciation && (
                          <div className="text-sm text-purple-300 italic mt-1">
                            /{card.pronunciation}/
                          </div>
                        )}
                        <div className="mt-4 text-xs text-gray-500 flex items-center gap-1">
                          <RotateCcw className="w-3 h-3" /> Tap to flip
                        </div>
                      </div>

                      {/* Back - Target Language */}
                      <div
                        className={`flip-card-face flip-card-back rounded-xl p-5 flex flex-col items-center justify-center text-center border-2 ${
                          card.learned === true
                            ? "border-green-500/50 bg-green-900/20"
                            : card.learned === false
                            ? "border-red-500/50 bg-red-900/20"
                            : "border-purple-500/50 bg-purple-900/20"
                        }`}
                      >
                        <div className="text-xs text-gray-500 mb-3 uppercase tracking-wider">
                          {targetLangObj.flag} {targetLangObj.name.split(" ")[0]}
                        </div>
                        <div
                          className="text-2xl font-bold mb-2"
                          dir={
                            targetLang === "persian" || targetLang === "arabic" || targetLang === "hebrew"
                              ? "rtl"
                              : "ltr"
                          }
                        >
                          {card.target}
                        </div>
                        {card.example && (
                          <div className="text-xs text-gray-400 mt-2 italic leading-relaxed">
                            {card.example}
                          </div>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            speak(card.target, targetLang);
                          }}
                          className="mt-3 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                        >
                          <Volume2 className="w-4 h-4 text-purple-300" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {card.flipped && card.learned === null && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-2 mt-3 justify-center"
                    >
                      <button
                        onClick={() => markCard(card.id, false)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg text-sm text-red-300 transition-colors"
                      >
                        <XCircle className="w-4 h-4" /> Again
                      </button>
                      <button
                        onClick={() => markCard(card.id, true)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 rounded-lg text-sm text-green-300 transition-colors"
                      >
                        <CheckCircle className="w-4 h-4" /> Got it!
                      </button>
                    </motion.div>
                  )}

                  <div className="flex justify-center mt-3">
                    <button
                      onClick={() => saveCard(card)}
                      disabled={savedCards.some((item) => item.id === card.id)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 rounded-lg text-sm text-purple-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Save className="w-4 h-4" /> {savedCards.some((item) => item.id === card.id) ? "Saved" : "Save card"}
                    </button>
                  </div>

                  {/* Learned badge */}
                  {card.learned !== null && (
                    <div className="flex justify-center mt-3">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          card.learned
                            ? "bg-green-500/20 text-green-300"
                            : "bg-red-500/20 text-red-300"
                        }`}
                      >
                        {card.learned ? "✓ Learned" : "✗ Review again"}
                      </span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={generateCards}
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl font-semibold shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-shadow flex items-center gap-2 disabled:opacity-50"
              >
                <Shuffle className="w-5 h-5" />
                New Cards
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={resetGame}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl font-semibold transition-colors flex items-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                Reset
              </motion.button>
            </div>

            {/* Results */}
            <AnimatePresence>
              {allReviewed && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 p-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl text-center"
                >
                  <div className="text-4xl mb-3">
                    {score.learned >= 6 ? "🎉" : score.learned >= 4 ? "👍" : "💪"}
                  </div>
                  <h3 className="text-xl font-bold mb-2">Session Complete!</h3>
                  <p className="text-gray-300 mb-4">
                    You learned <span className="text-green-400 font-bold">{score.learned}</span> new
                    words and marked{" "}
                    <span className="text-red-400 font-bold">{score.notLearned}</span> for review.
                  </p>
                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={generateCards}
                      className="px-5 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg font-medium flex items-center gap-2 transition-colors"
                    >
                      <Zap className="w-4 h-4" /> More Words
                    </button>
                    <button
                      onClick={() => {
                        setCards((prev) =>
                          prev
                            .filter((c) => c.learned === false)
                            .map((c) => ({ ...c, flipped: false, learned: null }))
                        );
                        setScore({ learned: 0, notLearned: 0 });
                      }}
                      className="px-5 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg font-medium flex items-center gap-2 transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" /> Review Mistakes
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
        </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-4 text-center text-sm text-gray-500">
          Powered by OpenRouter AI • Cards saved locally on your device •{" "}
          <span className="text-purple-400">
            {sourceLangObj.flag} → {targetLangObj.flag}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
