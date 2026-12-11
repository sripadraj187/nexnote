import type { ImageMediaType } from "@/types/ai";

export interface ModelRequest {
  system: string;
  prompt: string;
  maxTokens: number;
  effort: "low" | "medium" | "high";
  recovery?: boolean;
  signal: AbortSignal;
  imageBase64?: string;
  imageMediaType?: ImageMediaType;
}

export interface ModelCompletion {
  text: string;
  truncated?: boolean;
  remainingTokens?: number;
}

export interface AIModel {
  label: string;
  canRecoverRateLimit?: boolean;
  isConfigured(): boolean;
  complete(request: ModelRequest): Promise<ModelCompletion>;
}

export class ProviderError extends Error {
  constructor(message: string, public readonly status = 502, public readonly retryOutput = false) {
    super(message);
    this.name = "ProviderError";
  }
}

export function providerHttpError(label: string, status: number) {
  if (status === 401 || status === 403) {
    return new ProviderError(`${label} rejected the API credentials or model access. Check the key and model permissions.`);
  }
  if (status === 429) {
    return new ProviderError(`${label} rate limit reached. Wait briefly and try again.`, 429);
  }
  return new ProviderError(`${label} could not complete the request (HTTP ${status}). Check the configured model and try again.`);
}

export function providerConnectionError(label: string, error: unknown, signal: AbortSignal) {
  if (error instanceof ProviderError) return error;
  if (signal.aborted || (error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name))) {
    return new ProviderError(`${label} timed out or the request was canceled. Please try again.`, 504);
  }
  return new ProviderError(`Unable to connect to ${label}. Please try again.`);
}
