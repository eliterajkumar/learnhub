import Anthropic from "@anthropic-ai/sdk";
import { env } from "../config/env";
import { ApiError } from "./ApiError";

export const aiEnabled = (): boolean => env.ANTHROPIC_API_KEY.length > 0;

let client: Anthropic | null = null;
const getClient = (): Anthropic => {
  if (!aiEnabled()) {
    throw new ApiError(503, "AI disabled: set ANTHROPIC_API_KEY in backend .env");
  }
  if (!client) client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  return client;
};

export const MODEL = "claude-opus-4-8";

/** Single-shot completion with adaptive thinking. Returns concatenated text. */
export const askClaude = async (
  system: string,
  user: string,
  maxTokens = 2048
): Promise<string> => {
  const response = await getClient().messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    thinking: { type: "adaptive" },
    system,
    messages: [{ role: "user", content: user }],
  });
  return response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
};
