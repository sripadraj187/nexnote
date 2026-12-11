import { type AIModel, type ModelRequest, ProviderError, providerConnectionError, providerHttpError } from "./model";

export class GeminiProvider implements AIModel {
  readonly label = "Gemini";

  constructor(private readonly customKey?: string) {}

  private getApiKey() {
    return (this.customKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY)?.trim();
  }

  isConfigured() { return Boolean(this.getApiKey()); }

  async complete(request: ModelRequest) {
    const apiKey = this.getApiKey();
    if (!apiKey) throw new ProviderError("Gemini API key is not configured.", 503);
    const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";
    const parts = request.imageBase64
      ? [{ text: request.prompt }, { inlineData: {
        mimeType: request.imageMediaType ?? "image/jpeg", data: request.imageBase64,
      } }]
      : [{ text: request.prompt }];
    try {
      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        signal: request.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: request.system }] },
          contents: [{ role: "user", parts }],
          generationConfig: { responseMimeType: "application/json", maxOutputTokens: request.maxTokens },
        }),
      });
      if (!response.ok) {
        await response.body?.cancel();
        throw providerHttpError(this.label, response.status);
      }
      const data = await response.json();
      const candidate = data.candidates?.[0];
      if (data.promptFeedback?.blockReason || ["SAFETY", "PROHIBITED_CONTENT"].includes(candidate?.finishReason)) {
        throw new ProviderError("Gemini could not answer this request. Try rephrasing the question.", 422);
      }
      const reply = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
      const text = reply
        .filter((part: { thought?: boolean; text?: string }) => !part.thought && typeof part.text === "string")
        .map((part: { text: string }) => part.text).join("");
      return { text, truncated: candidate?.finishReason === "MAX_TOKENS" };
    } catch (error) {
      throw providerConnectionError(this.label, error, request.signal);
    }
  }
}
