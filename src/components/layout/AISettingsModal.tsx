"use client";

import { useState } from "react";
import { Settings, Key, Cpu, Check, X, ExternalLink, ShieldCheck } from "lucide-react";

export interface AISettings {
  provider: "groq" | "gemini" | "anthropic" | "openai";
  apiKey: string;
}

const STORAGE_KEY = "noteai_ai_settings";

export function loadAISettings(): AISettings {
  if (typeof window === "undefined") return { provider: "groq", apiKey: "" };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { provider: "groq", apiKey: "" };
    const saved = JSON.parse(raw) as { provider?: string; apiKey?: string };
    if (!saved.provider || ["autonomous", "ollama", "groq"].includes(saved.provider)
      || (saved.provider === "openai" && saved.apiKey?.startsWith("gsk_"))) {
      return { provider: "groq", apiKey: "" };
    }
    if (!["gemini", "anthropic", "openai"].includes(saved.provider)) {
      return { provider: "groq", apiKey: "" };
    }
    return { provider: saved.provider as AISettings["provider"], apiKey: typeof saved.apiKey === "string" ? saved.apiKey : "" };
  } catch {
    return { provider: "groq", apiKey: "" };
  }
}

export function saveAISettings(settings: AISettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

interface AISettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function AISettingsModal({ open, onClose }: AISettingsModalProps) {
  if (!open) return null;
  return <AISettingsModalContent onClose={onClose} />;
}

function AISettingsModalContent({ onClose }: { onClose: () => void }) {
  const [settings, setSettings] = useState<AISettings>(() => loadAISettings());
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    saveAISettings(settings);
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in no-print">
      <div className="studio-dialog bg-[#1e2535] border border-slate-700 rounded-2xl p-6 max-w-md w-full shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          aria-label="Close settings"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-2 text-indigo-400">
          <Settings className="w-5 h-5" />
          <h2 className="text-base font-bold text-white">AI Model &amp; Provider Settings</h2>
        </div>
        <p className="text-xs text-slate-400 mb-5 leading-relaxed">
          Choose the intelligence engine that generates your digital notebook solutions.
        </p>

        {/* Provider selection */}
        <div className="space-y-2 mb-5">
          <label
            onClick={() => setSettings((s) => ({ ...s, provider: "groq" }))}
            className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
              settings.provider === "groq"
                ? "bg-[var(--active-bg)] border-indigo-500 text-[var(--active-ink)]"
                : "bg-slate-900/50 border-slate-800 text-slate-300 hover:border-slate-700"
            }`}
          >
            <Cpu className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Groq</span>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-medium">
                  Server configured
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Uses the Groq key configured in .envgroq on the server. Text and image questions use separate Groq models.
              </p>
            </div>
          </label>

          <label
            onClick={() => setSettings((s) => ({ ...s, provider: "gemini" }))}
            className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
              settings.provider === "gemini"
                ? "bg-[var(--active-bg)] border-indigo-500 text-[var(--active-ink)]"
                : "bg-slate-900/50 border-slate-800 text-slate-300 hover:border-slate-700"
            }`}
          >
            <Key className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Google Gemini 2.0 / 1.5</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-medium">
                  Free Tier Available
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Fast multimodal solving with visual diagram and image question understanding.
              </p>
            </div>
          </label>

          <label
            onClick={() => setSettings((s) => ({ ...s, provider: "anthropic" }))}
            className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
              settings.provider === "anthropic"
                ? "bg-[var(--active-bg)] border-indigo-500 text-[var(--active-ink)]"
                : "bg-slate-900/50 border-slate-800 text-slate-300 hover:border-slate-700"
            }`}
          >
            <Key className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Anthropic Claude</span>
                <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full font-medium">
                  Claude 3.7 / 3.5
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Deep university-level academic reasoning and step-by-step proofs.
              </p>
            </div>
          </label>

          <label
            onClick={() => setSettings((s) => ({ ...s, provider: "openai" }))}
            className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
              settings.provider === "openai"
                ? "bg-[var(--active-bg)] border-indigo-500 text-[var(--active-ink)]"
                : "bg-slate-900/50 border-slate-800 text-slate-300 hover:border-slate-700"
            }`}
          >
            <Key className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">OpenAI</span>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full font-medium">
                  OpenAI models
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Connect using an OpenAI API key.
              </p>
            </div>
          </label>
        </div>

        {/* API Key input if external provider */}
        {settings.provider !== "groq" && (
          <div className="mb-5 animate-fade-in">
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              {settings.provider === "gemini" && "Gemini API Key"}
              {settings.provider === "anthropic" && "Anthropic Claude API Key"}
              {settings.provider === "openai" && "OpenAI API Key"}
            </label>
            <input
              type="password"
              value={settings.apiKey}
              onChange={(e) => setSettings((s) => ({ ...s, apiKey: e.target.value }))}
              placeholder={
                settings.provider === "gemini"
                  ? "AIzaSy..."
                  : settings.provider === "anthropic"
                  ? "sk-ant-api03..."
                  : "sk-..."
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500 outline-none"
            />
            <div className="flex items-center justify-between mt-1.5 text-[11px]">
              <span className="text-slate-500 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Key stays securely in your browser
              </span>
              <a
                href={
                  settings.provider === "gemini"
                    ? "https://aistudio.google.com/app/apikey"
                    : settings.provider === "anthropic"
                    ? "https://console.anthropic.com/"
                    : "https://platform.openai.com/api-keys"
                }
                target="_blank"
                rel="noreferrer"
                className="text-indigo-400 hover:underline flex items-center gap-1"
              >
                Get API key
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-900/40 transition-colors"
          >
            {savedNotice ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-300" />
                Saved!
              </>
            ) : (
              "Save Settings"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
