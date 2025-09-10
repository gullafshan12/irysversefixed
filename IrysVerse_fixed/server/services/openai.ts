import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || "default_key"
});

// Basic text analysis and generation
export async function generateText(prompt: string, options?: {
  maxTokens?: number;
  temperature?: number;
  systemMessage?: string;
}): Promise<string> {
  const { maxTokens = 500, temperature = 0.7, systemMessage } = options || {};

  const messages: any[] = [];
  
  if (systemMessage) {
    messages.push({ role: "system", content: systemMessage });
  }
  
  messages.push({ role: "user", content: prompt });

  const response = await openai.chat.completions.create({
    model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    messages,
    max_tokens: maxTokens,
    temperature,
  });

  return response.choices[0]?.message?.content || "";
}

// Structured JSON response generation
export async function generateStructuredResponse<T>(
  prompt: string,
  schema: string,
  systemMessage?: string
): Promise<T> {
  const messages: any[] = [];
  
  if (systemMessage) {
    messages.push({ role: "system", content: systemMessage });
  }
  
  messages.push({ 
    role: "user", 
    content: `${prompt}\n\nPlease respond with valid JSON in this format: ${schema}` 
  });

  const response = await openai.chat.completions.create({
    model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    messages,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response generated");
  }

  try {
    return JSON.parse(content) as T;
  } catch (error) {
    throw new Error("Failed to parse JSON response");
  }
}

// Content moderation
export async function moderateContent(content: string): Promise<{
  flagged: boolean;
  categories: string[];
  categoryScores: Record<string, number>;
}> {
  const response = await openai.moderations.create({
    input: content,
  });

  const result = response.results[0];
  
  const flaggedCategories = Object.entries(result.categories)
    .filter(([_, flagged]) => flagged)
    .map(([category]) => category);

  return {
    flagged: result.flagged,
    categories: flaggedCategories,
    categoryScores: result.category_scores,
  };
}

// Content enhancement for social media
export async function enhanceContent(content: string): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are a social media content enhancement assistant. Improve the given content while maintaining its original meaning and tone. Make it more engaging, clear, and professional without changing the core message. Keep it concise and suitable for social media."
        },
        {
          role: "user",
          content: `Please enhance this social media post: "${content}"`
        }
      ],
      max_tokens: 200,
      temperature: 0.3,
    });

    return response.choices[0]?.message?.content || content;
  } catch (error) {
    console.error('Content enhancement error:', error);
    return content; // Return original content if enhancement fails
  }
}

// Sentiment analysis
export async function analyzeSentiment(text: string): Promise<{
  rating: number;
  confidence: number;
  summary: string;
}> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are a sentiment analysis expert. Analyze the sentiment of the text and provide a rating from 1 to 5 stars (1=very negative, 5=very positive), a confidence score between 0 and 1, and a brief summary. Respond with JSON in this format: { 'rating': number, 'confidence': number, 'summary': string }"
        },
        {
          role: "user",
          content: text
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0]?.message?.content || "{}");

    return {
      rating: Math.max(1, Math.min(5, Math.round(result.rating || 3))),
      confidence: Math.max(0, Math.min(1, result.confidence || 0.5)),
      summary: result.summary || "Sentiment analysis unavailable"
    };
  } catch (error) {
    console.error('Sentiment analysis error:', error);
    return {
      rating: 3,
      confidence: 0.5,
      summary: "Sentiment analysis failed"
    };
  }
}

// Generate hashtags for content
export async function generateHashtags(content: string, maxTags = 5): Promise<string[]> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: `Generate relevant hashtags for social media content. Return a JSON array of hashtag strings (without # symbol). Maximum ${maxTags} hashtags. Focus on relevant, popular, and trending tags.`
        },
        {
          role: "user",
          content: `Generate hashtags for this content: "${content}"`
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0]?.message?.content || "{}");
    return Array.isArray(result.hashtags) ? result.hashtags.slice(0, maxTags) : [];
  } catch (error) {
    console.error('Hashtag generation error:', error);
    return [];
  }
}

// Generate response for Irys AI assistant
export async function generateIrysAIResponse(message: string, context?: string): Promise<string> {
  const systemMessage = `You are Irys AI, an intelligent assistant for the IrysVerse decentralized social platform. You help users with:

- Blockchain and cryptocurrency questions
- Understanding Irys datachain technology (100k TPS, low-cost storage, EVM compatibility)
- Social media best practices
- Content creation and optimization
- Platform features and navigation
- Multi-chain wallet integration (EVM and Solana)
- Data ownership and decentralized storage concepts

Key Irys features to highlight:
- 100,000 transactions per second (6,000x faster than Filecoin)
- Ultra-low latency data access (near-instant vs days for traditional storage)
- 16x cheaper than Arweave with fixed pricing
- EVM-compatible execution layer (IrysVM)
- AI-ready architecture for future enhancements
- True data ownership and programmable data

Keep responses helpful, accurate, and focused on the Irys ecosystem. Be friendly and professional. ${context ? `\n\nAdditional context: ${context}` : ''}`;

  return generateText(message, {
    maxTokens: 500,
    temperature: 0.7,
    systemMessage
  });
}

// Content recommendation based on user preferences
export async function generateContentRecommendations(
  userInterests: string[],
  recentActivity: string,
  maxRecommendations = 3
): Promise<string[]> {
  try {
    const prompt = `Based on user interests: ${userInterests.join(', ')} and recent activity: "${recentActivity}", suggest ${maxRecommendations} engaging content topics for a decentralized social media platform. Focus on blockchain, technology, and social trends.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: `Generate content recommendations as a JSON array of strings. Each recommendation should be a concise, engaging topic suggestion suitable for social media posts.`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0]?.message?.content || "{}");
    return Array.isArray(result.recommendations) ? result.recommendations : [];
  } catch (error) {
    console.error('Content recommendation error:', error);
    return [];
  }
}

export { openai };
