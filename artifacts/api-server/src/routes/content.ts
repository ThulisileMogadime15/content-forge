import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { GenerateContentBody } from "@workspace/api-zod";

const router: IRouter = Router();

const CONTENT_TYPE_INSTRUCTIONS: Record<string, string> = {
  "blog-post": "Write a well-structured blog post with an engaging introduction, body sections, and conclusion.",
  "social-media": "Write an engaging social media post optimized for maximum engagement. Keep it concise and punchy.",
  "email": "Write a professional email with a clear subject line suggestion, greeting, body, and sign-off.",
  "product-description": "Write a compelling product description that highlights features, benefits, and a strong call to action.",
  "ad-copy": "Write persuasive advertising copy with a strong headline, key benefits, and a clear call to action.",
  "press-release": "Write a formal press release following AP style with headline, dateline, body paragraphs, and boilerplate.",
  "video-script": "Write an engaging video script with scene directions, narration, and a clear structure.",
  "landing-page": "Write compelling landing page copy with a headline, subheadline, benefits section, social proof, and CTA.",
};

const TONE_INSTRUCTIONS: Record<string, string> = {
  "professional": "Use a professional, authoritative, and polished tone.",
  "casual": "Use a casual, conversational, and approachable tone. Feel free to use everyday language.",
  "persuasive": "Use a persuasive, compelling tone that motivates action and addresses objections.",
  "humorous": "Use a witty, playful, and humorous tone. Add appropriate jokes or light-hearted elements.",
  "formal": "Use a formal, precise, and structured tone suitable for official communications.",
  "inspirational": "Use an uplifting, motivational, and inspiring tone that energizes the reader.",
  "empathetic": "Use a warm, empathetic, and understanding tone that connects emotionally with the reader.",
};

router.post("/content/generate", async (req, res): Promise<void> => {
  const parsed = GenerateContentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { contentType, topic, tone, outputType, language } = parsed.data;

  if (outputType === "image") {
    const imagePrompt = `${topic}. Style: high quality, visually striking, detailed, professional.`;
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: imagePrompt,
      n: 1,
      size: "1024x1024",
      quality: "standard",
    });

    const imageUrl = (response.data ?? [])[0]?.url ?? "";

    res.json({
      outputType: "image",
      imageUrl,
      contentType,
      topic,
      tone,
    });
    return;
  }

  if (outputType === "code") {
    const lang = language ?? "typescript";
    const toneInstruction = TONE_INSTRUCTIONS[tone] ?? `Use a ${tone} tone.`;
    const systemPrompt = `You are an expert software engineer. Write clean, well-commented ${lang} code. ${toneInstruction} Return ONLY the raw code — no markdown fences, no explanations before or after. Add inline comments to explain key parts.`;
    const userMessage = `Write ${lang} code for: ${topic}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
    });

    const content = completion.choices[0]?.message?.content ?? "";

    res.json({
      outputType: "code",
      content,
      language: lang,
      contentType,
      topic,
      tone,
    });
    return;
  }

  const contentTypeInstruction =
    CONTENT_TYPE_INSTRUCTIONS[contentType] ??
    `Write high-quality ${contentType} content.`;
  const toneInstruction =
    TONE_INSTRUCTIONS[tone] ??
    `Use a ${tone} tone.`;

  const systemPrompt = `You are an expert content writer. ${contentTypeInstruction} ${toneInstruction} Produce polished, ready-to-use content without meta-commentary or instructions.`;
  const userMessage = `Write ${contentType.replace(/-/g, " ")} content about: ${topic}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
  });

  const content = completion.choices[0]?.message?.content ?? "";

  res.json({
    outputType: "text",
    content,
    contentType,
    topic,
    tone,
  });
});

export default router;
