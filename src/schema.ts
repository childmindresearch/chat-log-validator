import { z } from "zod";

/* -----------------------------------------------------------------------------
 * Inputs
 * -------------------------------------------------------------------------- */

export type InputFileType = "json" | "zip";

/* -----------------------------------------------------------------------------
 * Claude Manifest Exports
 * -------------------------------------------------------------------------- */

const ClaudeManifestDataFileSchema = z.object({
  batch_index: z.number(),
  export_url: z.url(),
  category: z.string(),
  part: z.number(),
  filename: z.string(),
});

export const ClaudeManifestSchema = z.object({
  instructions: z.string(),
  created_at: z.string(),
  total_files: z.number(),
  data_files: z.array(ClaudeManifestDataFileSchema),
});

export type ClaudeManifest = z.infer<typeof ClaudeManifestSchema>;

/* -----------------------------------------------------------------------------
 * Claude Conversation Parsing
 * -------------------------------------------------------------------------- */

export const ClaudeTextContentSchema = z.looseObject({
  type: z.literal("text"),
  text: z.string(),
  citations: z.array(z.any()),
  flags: z.array(z.any()).nullable(),
  start_timestamp: z.string().nullable(),
  stop_timestamp: z.string().nullable(),
});

export const ClaudeOtherContentSchema = z.looseObject({
  type: z.string(),
});

export const ClaudeChatMessageContentSchema = z.union([
  ClaudeTextContentSchema,
  ClaudeOtherContentSchema,
]);

export const ClaudeChatMessageSchema = z.looseObject({
  attachments: z.array(z.any()),
  content: z.array(ClaudeChatMessageContentSchema),
  created_at: z.string(),
  files: z.array(z.any()),
  parent_message_uuid: z.uuid().nullish(),
  sender: z.enum(["human", "assistant"]).or(z.string()),
  text: z.string(),
  updated_at: z.string(),
  uuid: z.uuid(),
});

export type ClaudeChatMessage = z.infer<typeof ClaudeChatMessageSchema>;

export const ClaudeConversationSchema = z.looseObject({
  account: z.looseObject({
    uuid: z.uuid(),
  }),
  chat_messages: z.array(ClaudeChatMessageSchema),
  created_at: z.string(),
  name: z.string(),
  summary: z.string(),
  updated_at: z.string(),
  uuid: z.uuid(),
});

export type ClaudeConversation = z.infer<typeof ClaudeConversationSchema>;

export const ClaudeConversationArraySchema = z.array(ClaudeConversationSchema);

export type ClaudeConversationArray = z.infer<typeof ClaudeConversationArraySchema>;

/* -----------------------------------------------------------------------------
 * ChatGPT Conversation Parsing
 * -------------------------------------------------------------------------- */

// See: https://github.com/xuy/docs-for-agents/blob/main/ChatGPT_export_schema.md

export const ChatGPTRoleSchema = z.enum(["user", "assistant", "system", "tool"]);

export type ChatGPTRole = z.infer<typeof ChatGPTRoleSchema>;

export const ChatGPTMessageSchema = z.looseObject({
  id: z.any(),
  author: z.looseObject({
    role: ChatGPTRoleSchema,
  }),
  create_time: z.number().nullable(),
  content: z.looseObject({
    content_type: z.string(),
    parts: z.array(z.any()).optional(),
  }),
});

export type ChatGPTMessage = z.infer<typeof ChatGPTMessageSchema>;

export const ChatGPTMappingSchema = z.record(
  z.string(),
  z.looseObject({
    id: z.string(),
    parent: z.string().nullable(),
    children: z.array(z.uuid()).nullish(),
    message: ChatGPTMessageSchema.nullable(),
  }),
);

export type ChatGPTMapping = z.infer<typeof ChatGPTMappingSchema>;

export const ChatGPTConversationSchema = z.looseObject({
  id: z.uuid().nullish(),
  title: z.string().nullish(),
  create_time: z.number().nullish(),
  update_time: z.number().nullish(),
  mapping: ChatGPTMappingSchema.nullish(),
});

export type ChatGPTConversation = z.infer<typeof ChatGPTConversationSchema>;

export const ChatGPTConversationArraySchema = z.array(ChatGPTConversationSchema);

export type ChatGPTConversationArray = z.infer<typeof ChatGPTConversationArraySchema>;

/* -----------------------------------------------------------------------------
 * ChatGPT Manifest Parsing (V2)
 * -------------------------------------------------------------------------- */

// TODO: Parse and validate manifests from V2 ChatGPT exports

/* -----------------------------------------------------------------------------
 * ChatGPT Conversation Parsing (V2)
 * -------------------------------------------------------------------------- */

export const ChatGPTMessageSchemaV2 = z.looseObject({
  id: z.uuid(),
  role: ChatGPTRoleSchema,
  isUser: z.boolean(),
  model: z.string().nullable(),
  timestampUtc: z.iso.datetime().nullable(),
  message: z.string(),
});

export const ChatGPTConversationSchemaV2 = z.looseObject({
  id: z.uuid(),
  title: z.string().nullish(),
  createTimeUtc: z.iso.datetime(),
  updateTimeUtc: z.iso.datetime().nullish(),
  contentIncluded: z.boolean(),
  messages: z.array(ChatGPTMessageSchemaV2),
});

export type ChatGPTConversationV2 = z.infer<typeof ChatGPTConversationSchemaV2>;

export const ChatGPTConversationArraySchemaV2 = z.array(ChatGPTConversationSchemaV2);

export type ChatGPTConversationArrayV2 = z.infer<typeof ChatGPTConversationArraySchemaV2>;

/* -----------------------------------------------------------------------------
 * Gemini Prompt Parsing
 * -------------------------------------------------------------------------- */

export const GeminiSafeHtmlItemSchema = z.looseObject({
  html: z.string(),
});

export const GeminiDetailsSchema = z.looseObject({
  name: z.string().optional(),
  url: z.string().optional(),
});

export const GeminiSubtitlesSchema = z.looseObject({
  name: z.string().optional(),
  url: z.string().optional(),
});

export const BaseGeminiPromptSchema = z.looseObject({
  header: z.string(),
  title: z.string(),
  time: z.iso.datetime(),
});

export type BaseGeminiPrompt = z.infer<typeof BaseGeminiPromptSchema>;

export const GeminiPromptSchema = z.looseObject({
  header: z.string(),
  title: z.string(),
  time: z.iso.datetime().optional(),
  products: z.array(z.string()),
  activityControls: z.array(z.string()),
  safeHtmlItem: z.array(GeminiSafeHtmlItemSchema).optional(),
  details: z.array(GeminiDetailsSchema).optional(),
  subtitles: z.array(GeminiSubtitlesSchema).optional(),
  attachedFiles: z.array(z.string()).optional(),
});

export type GeminiPrompt = z.infer<typeof GeminiPromptSchema>;

export const GeminiPromptArraySchema = z.array(GeminiPromptSchema);

export type GeminiPromptArray = z.infer<typeof GeminiPromptArraySchema>;

/* -----------------------------------------------------------------------------
 * Valid Data Sources
 * -------------------------------------------------------------------------- */

export const validSources = ["claude", "chatgpt", "chatgpt_v2", "gemini"] as const;

export const ValidSourceSchema = z.enum(validSources);

export type ValidSource = z.infer<typeof ValidSourceSchema>;

export const validSourceLabelMap: Record<ValidSource, string> = {
  claude: "Claude",
  chatgpt: "ChatGPT",
  chatgpt_v2: "ChatGPT",
  gemini: "Gemini",
};

export function formatSource(source: ValidSource) {
  return validSourceLabelMap[source];
}

type ExhaustiveSourceMap<T extends Record<ValidSource, unknown>> = T;

export type ValidSourceDataMap = ExhaustiveSourceMap<{
  claude: ClaudeConversationArray;
  chatgpt: ChatGPTConversationArray;
  chatgpt_v2: ChatGPTConversationArrayV2;
  gemini: GeminiPromptArray;
}>;

export const validSourceSchemaMap = {
  claude: ClaudeConversationArraySchema,
  chatgpt: ChatGPTConversationArraySchema,
  chatgpt_v2: ChatGPTConversationArraySchemaV2,
  gemini: GeminiPromptArraySchema,
} satisfies { [S in ValidSource]: z.ZodType<ValidSourceDataMap[S]> };

export type ValidDataT<S extends ValidSource> = {
  source: S;
  content: ValidSourceDataMap[S];
};

export type ValidData = { [S in ValidSource]: ValidDataT<S> }[ValidSource];
