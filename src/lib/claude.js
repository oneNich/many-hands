import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
});

export async function chatWithClaude(messages, systemPrompt) {
  try {
    const response = await client.messages.create({
      model: "claude-opus-4-1-latest",
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
    });

    return response.content[0].text;
  } catch (error) {
    console.error("Claude API error:", error);
    throw error;
  }
}
