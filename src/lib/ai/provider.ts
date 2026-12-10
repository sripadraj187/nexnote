import { AIProvider } from "@/types/ai";
import { AnthropicProvider } from "./anthropic";
import { GeminiProvider } from "./gemini";
import { OpenAIProvider, ProviderError } from "./openai";

export function getAIProvider(customProvider?: string, customKey?: string): AIProvider {
  const selected = customProvider && !["autonomous", "ollama"].includes(customProvider)
    ? customProvider : process.env.AI_PROVIDER || "groq";
  let provider: AIProvider;
  switch (selected) {
    case "groq": provider = new OpenAIProvider(customKey, "groq"); break;
    case "openai": provider = new OpenAIProvider(customKey, "openai"); break;
    case "gemini": provider = new GeminiProvider(customKey); break;
    case "anthropic": provider = new AnthropicProvider(); break;
    default: throw new ProviderError("Choose a supported AI provider in Settings.", 400);
  }
  if (!provider.isConfigured()) {
    throw new ProviderError(selected === "groq"
      ? "Add GROQ_API_KEY to .envgroq and restart the development server."
      : `The ${selected} API key is not configured.`, 503);
  }
  return provider;
}

export function isAIConfigured(): boolean {
  try { return getAIProvider().isConfigured(); } catch { return false; }
}
