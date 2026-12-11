import Anthropic from "@anthropic-ai/sdk";
import { type AIModel, type ModelRequest, ProviderError, providerConnectionError, providerHttpError } from "./model";

export class AnthropicProvider implements AIModel {
  readonly label = "Anthropic";

  constructor(private readonly customKey?: string) {}

  private getApiKey() { return (this.customKey || process.env.ANTHROPIC_API_KEY)?.trim(); }

  isConfigured() { return Boolean(this.getApiKey()); }

  async complete(request: ModelRequest) {
    const apiKey = this.getApiKey();
    if (!apiKey) throw new ProviderError("Anthropic API key is not configured.", 503);
    const content: Anthropic.ContentBlockParam[] = [{ type: "text", text: request.prompt }];
    if (request.imageBase64) {
      content.push({ type: "image", source: {
        type: "base64", media_type: request.imageMediaType ?? "image/jpeg", data: request.imageBase64,
      } });
    }
    try {
      const response = await new Anthropic({ apiKey, maxRetries: 0 }).messages.create({
        model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
        max_tokens: request.maxTokens,
        system: request.system,
        messages: [{ role: "user", content }],
      }, { signal: request.signal });
      if (response.stop_reason === "refusal") {
        throw new ProviderError("Anthropic could not answer this request. Try rephrasing the question.", 422);
      }
      return { text: response.content.filter(block => block.type === "text").map(block => block.text).join(""),
        truncated: response.stop_reason === "max_tokens" };
    } catch (error) {
      if (error instanceof Anthropic.APIError && error.status) throw providerHttpError(this.label, error.status);
      throw providerConnectionError(this.label, error, request.signal);
    }
  }
}
