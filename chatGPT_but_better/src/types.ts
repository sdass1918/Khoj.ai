import { z } from "zod";

const MAX_CHAT_TOKENS = 1000;

export const MODELS = ["google/gemini-2.5-pro-exp-03-25", "google/gemini-2.0-flash-exp:free", "openai/gpt-oss-20b:free"]

export const chatInterfaceSchema = z.object({
    conversationID: z.uuid().optional(),
    message: z.string().max(MAX_CHAT_TOKENS),
    model: z.enum(MODELS)
})

export type Models = "google/gemini-2.5-pro-exp-03-25" | "google/gemini-2.0-flash-exp:free" | "openai/gpt-oss-20b:free";

export enum Role  {
    Agent = "assistant",
    User = "user"
}

export type Message = {
    role: Role,
    content: string,
}

export type Messages = Message[];