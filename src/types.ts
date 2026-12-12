/** Shared types for tinyllm's public API and its fake server. */

export type ModelName = "small-1" | "large-1";

export type Role = "user" | "assistant";

export interface Message {
  role: Role;
  content: string;
}

/** What the app passes to `client.messages.stream()`, and what the server receives. */
export interface ChatRequest {
  model: ModelName;
  max_output_tokens: number;
  system?: string;
  messages: Message[];
}

export interface Usage {
  input_tokens: number;
  output_tokens: number;
}

export type StopReason = "end_turn" | "max_output_tokens";

/** What `stream.done` resolves to. */
export interface StreamResult {
  usage: Usage;
  stop_reason: StopReason;
}
