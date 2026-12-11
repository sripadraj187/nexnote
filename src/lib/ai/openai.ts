import { type AIModel, type ModelRequest, ProviderError, providerConnectionError, providerHttpError } from "./model";

type Provider = "openai" | "groq";

export class OpenAIProvider implements AIModel {
  constructor(private readonly customKey?: string, private readonly provider: Provider = "openai") {}

  get label() { return this.provider === "groq" ? "Groq" : "OpenAI"; }

  get canRecoverRateLimit() {
    return this.provider === "groq" && /^openai\/gpt-oss-(20b|120b)$/.test(this.groqTextModel);
  }

  private get groqTextModel() { return process.env.GROQ_MODEL || "openai/gpt-oss-120b"; }

  private getApiKey() {
    return (this.customKey || (this.provider === "groq"
      ? process.env.GROQ_API_KEY : process.env.OPENAI_API_KEY))?.trim();
  }

  isConfigured() { return Boolean(this.getApiKey()); }

  async complete(request: ModelRequest) {
    const apiKey = this.getApiKey();
    const label = this.label;
    if (!apiKey) throw new ProviderError(label + " API key is not configured.", 503);
    const isGroq = this.provider === "groq";
    const model = isGroq
      ? request.imageBase64 ? process.env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b"
        : request.recovery && this.canRecoverRateLimit ? "qwen/qwen3.8-27b" : this.groqTextModel
      : process.env.OPENAI_MODEL || "gpt-4o-mini";
    const messages = [
      { role: "system", content: request.system },
      { role: "user", content: request.imageBase64 ? [
        { type: "text", text: request.prompt },
        { type: "image_url", image_url: {
          url: "data:" + (request.imageMediaType ?? "image/jpeg") + ";base64," + request.imageBase64,
        } },
      ] : request.prompt },
    ];
    const isGptOss = isGroq && /^openai\/gpt-oss-(20b|120b)$/.test(model);
    const reasoning = isGptOss
      ? { reasoning_effort: request.effort, include_reasoning: false }
      : isGroq && model === "qwen/qwen3.8-27b"
        ? { reasoning_effort: request.effort === "high" ? "medium" : request.effort, reasoning_format: "hidden" }
        : {};
    try {
      const response = await fetch(isGroq ? "https://api.groq.com/openai/v1/chat/completions"
        : "https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
        signal: request.signal,
        body: JSON.stringify({ model, messages, response_format: { type: "json_object" },
          ...reasoning, max_completion_tokens: request.maxTokens }),
      });
      if (!response.ok) {
        if (response.status === 400 && isGroq) {
          // Groq can reject invalid model JSON before returning a completion.
          const body = await response.json().catch(() => null);
          if (body?.error?.code === "json_validate_failed" || body?.error?.code === "json_schema_validation_failed") {
            throw new ProviderError("Groq returned invalid notebook JSON.", 502, true);
          }
        } else {
          await response.body?.cancel();
        }
        throw providerHttpError(label, response.status);
      }
      const data = await response.json();
      const choice = data.choices?.[0];
      if (choice?.finish_reason === "content_filter" || choice?.message?.refusal) {
        throw new ProviderError(label + " could not answer this request. Try rephrasing the question.", 422);
      }
      const budget = isGroq ? response.headers.get("x-ratelimit-remaining-tokens") : null;
      return { text: typeof choice?.message?.content === "string" ? choice.message.content : "",
        truncated: choice?.finish_reason === "length",
        remainingTokens: budget !== null && /^\d+$/.test(budget) ? Number(budget) : undefined };
    } catch (error) {
      throw providerConnectionError(label, error, request.signal);
    }
  }
}
