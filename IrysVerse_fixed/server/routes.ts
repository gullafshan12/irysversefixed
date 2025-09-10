import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiService } from "./services/ai-service";
import { insertUserSchema, insertPostSchema, insertChatMessageSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.get("/api/user/profile", async (req, res) => {
    try {
      const address = req.query.address as string;
      if (!address) {
        return res.status(400).json({ message: "Address is required" });
      }

      let user = await storage.getUserByAddress(address);
      if (!user) {
        // Create user if doesn't exist
        user = await storage.createUser({
          address,
          chain: req.query.chain as 'ethereum' | 'solana' || 'ethereum',
        });
      }

      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user profile" });
    }
  });

  app.patch("/api/user/profile", async (req, res) => {
    try {
      const { address, username, bio, avatar } = req.body;
      
      if (!address) {
        return res.status(400).json({ message: "Address is required" });
      }

      let user = await storage.getUserByAddress(address);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const updatedUser = await storage.updateUser(user.id, {
        username,
        bio,
        avatar,
      });

      res.json(updatedUser);
    } catch (error) {
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Post routes
  app.get("/api/posts", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const posts = await storage.getPosts(limit, offset);
      
      // Enrich posts with author information
      const enrichedPosts = await Promise.all(
        posts.map(async (post) => {
          const author = await storage.getUser(post.authorId);
          return {
            ...post,
            author: {
              username: author?.username,
              address: author?.address,
              avatar: author?.avatar,
            },
          };
        })
      );

      res.json(enrichedPosts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch posts" });
    }
  });

  app.post("/api/posts", async (req, res) => {
    try {
      const validatedData = insertPostSchema.parse(req.body);
      
      // Ensure user exists
      let user = await storage.getUserByAddress(validatedData.authorId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Content moderation
      const moderation = await aiService.moderateContent(validatedData.content);
      if (!moderation.safe) {
        return res.status(400).json({ 
          message: "Content violates community guidelines",
          reason: moderation.reason 
        });
      }

      const post = await storage.createPost({
        ...validatedData,
        authorId: user.id,
      });

      const author = await storage.getUser(post.authorId);
      const enrichedPost = {
        ...post,
        author: {
          username: author?.username,
          address: author?.address,
          avatar: author?.avatar,
        },
      };

      res.json(enrichedPost);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid post data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create post" });
    }
  });

  app.post("/api/posts/:id/like", async (req, res) => {
    try {
      const postId = req.params.id;
      const userAddress = req.body.userAddress;

      if (!userAddress) {
        return res.status(400).json({ message: "User address is required" });
      }

      const user = await storage.getUserByAddress(userAddress);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const post = await storage.getPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      const interaction = await storage.likePost(user.id, postId);
      res.json(interaction);
    } catch (error) {
      res.status(500).json({ message: "Failed to like post" });
    }
  });

  // Chat routes
  app.get("/api/chat/messages", async (req, res) => {
    try {
      const userAddress = req.query.userAddress as string;
      
      if (!userAddress) {
        return res.status(400).json({ message: "User address is required" });
      }

      const user = await storage.getUserByAddress(userAddress);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const messages = await storage.getChatMessages(user.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch chat messages" });
    }
  });

  app.post("/api/chat/send", async (req, res) => {
    try {
      const { message, userAddress } = req.body;
      
      if (!userAddress) {
        return res.status(400).json({ message: "User address is required" });
      }

      const user = await storage.getUserByAddress(userAddress);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Generate AI response
      const aiResponse = await aiService.generateResponse(message);

      // Store the conversation
      const chatMessage = await storage.createChatMessage({
        userId: user.id,
        message,
        response: aiResponse,
      });

      res.json(chatMessage);
    } catch (error) {
      res.status(500).json({ message: "Failed to process chat message" });
    }
  });

  // Trending and discovery routes
  app.get("/api/trending", async (req, res) => {
    try {
      // Mock trending data - in production this would analyze post content and hashtags
      const trending = [
        { tag: '#DatachainRevolution', posts: '12.5K' },
        { tag: '#AI100kTPS', posts: '8.9K' },
        { tag: '#DecentralizedSocial', posts: '6.2K' },
      ];
      
      res.json(trending);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch trending topics" });
    }
  });

  app.get("/api/users/suggested", async (req, res) => {
    try {
      // Mock suggested users - in production this would use ML algorithms
      const suggested = [
        { id: '1', username: 'irys_builder', address: '0x1234567890123456789012345678901234567890' },
        { id: '2', username: 'blockchain_dev', address: '0x9876543210987654321098765432109876543210' },
      ];
      
      res.json(suggested);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch suggested users" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
