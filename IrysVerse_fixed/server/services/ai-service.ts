import OpenAI from "openai";

export class AIService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || 'your-openai-api-key',
    });
  }

  async generateResponse(message: string): Promise<string> {
    try {
      // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      const response = await this.openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: `You are Irys AI, an intelligent assistant for the IrysVerse decentralized social platform. You help users with:
            
            - Blockchain and cryptocurrency questions
            - Understanding Irys datachain technology (100k TPS, low-cost storage, EVM compatibility)
            - Social media best practices
            - Content creation and optimization
            - Platform features and navigation
            
            Keep responses helpful, accurate, and focused on the Irys ecosystem. Be friendly and professional.`,
          },
          {
            role: "user",
            content: message,
          },
        ],
        max_tokens: 500,
        temperature: 0.7,
      });

      return response.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response at this time.";
    } catch (error) {
      console.error('AI service error:', error);
      throw new Error('Failed to generate AI response');
    }
  }

  async moderateContent(content: string): Promise<{ safe: boolean; reason?: string }> {
    try {
      const response = await this.openai.moderations.create({
        input: content,
      });

      const result = response.results[0];
      
      if (result.flagged) {
        const flaggedCategories = Object.entries(result.categories)
          .filter(([_, flagged]) => flagged)
          .map(([category]) => category);
        
        return {
          safe: false,
          reason: `Content flagged for: ${flaggedCategories.join(', ')}`,
        };
      }

      return { safe: true };
    } catch (error) {
      console.error('Content moderation error:', error);
      // If moderation fails, default to safe
      return { safe: true };
    }
  }

  async enhanceContent(content: string): Promise<string> {
    try {
      // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      const response = await this.openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a content enhancement assistant. Improve the given social media content while maintaining its original meaning and tone. Make it more engaging, clear, and professional without changing the core message.",
          },
          {
            role: "user",
            content: `Please enhance this social media post: "${content}"`,
          },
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
}

export const aiService = new AIService();
