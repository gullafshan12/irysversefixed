import { type User, type InsertUser, type Post, type InsertPost, type ChatMessage, type InsertChatMessage, type Follow, type PostInteraction } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByAddress(address: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Post operations
  getPost(id: string): Promise<Post | undefined>;
  getPosts(limit?: number, offset?: number): Promise<Post[]>;
  getPostsByUser(userId: string): Promise<Post[]>;
  createPost(post: InsertPost): Promise<Post>;
  updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined>;
  deletePost(id: string): Promise<boolean>;

  // Social operations
  followUser(followerId: string, followingId: string): Promise<Follow>;
  unfollowUser(followerId: string, followingId: string): Promise<boolean>;
  getFollowing(userId: string): Promise<string[]>;
  getFollowers(userId: string): Promise<string[]>;

  // Post interactions
  likePost(userId: string, postId: string): Promise<PostInteraction>;
  unlikePost(userId: string, postId: string): Promise<boolean>;
  sharePost(userId: string, postId: string): Promise<PostInteraction>;

  // Chat operations
  getChatMessages(userId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private posts: Map<string, Post> = new Map();
  private follows: Map<string, Follow> = new Map();
  private postInteractions: Map<string, PostInteraction> = new Map();
  private chatMessages: Map<string, ChatMessage> = new Map();

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByAddress(address: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.address === address);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Post operations
  async getPost(id: string): Promise<Post | undefined> {
    return this.posts.get(id);
  }

  async getPosts(limit = 50, offset = 0): Promise<Post[]> {
    const allPosts = Array.from(this.posts.values())
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      .slice(offset, offset + limit);
    
    return allPosts;
  }

  async getPostsByUser(userId: string): Promise<Post[]> {
    return Array.from(this.posts.values())
      .filter(post => post.authorId === userId)
      .sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async createPost(insertPost: InsertPost): Promise<Post> {
    const id = randomUUID();
    const post: Post = { 
      ...insertPost,
      id,
      likes: 0,
      replies: 0,
      shares: 0,
      createdAt: new Date(),
    };
    this.posts.set(id, post);
    return post;
  }

  async updatePost(id: string, updates: Partial<Post>): Promise<Post | undefined> {
    const post = this.posts.get(id);
    if (!post) return undefined;
    
    const updatedPost = { ...post, ...updates };
    this.posts.set(id, updatedPost);
    return updatedPost;
  }

  async deletePost(id: string): Promise<boolean> {
    return this.posts.delete(id);
  }

  // Social operations
  async followUser(followerId: string, followingId: string): Promise<Follow> {
    const id = randomUUID();
    const follow: Follow = {
      id,
      followerId,
      followingId,
      createdAt: new Date(),
    };
    this.follows.set(id, follow);
    return follow;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<boolean> {
    const followKey = Array.from(this.follows.entries()).find(
      ([_, follow]) => follow.followerId === followerId && follow.followingId === followingId
    )?.[0];
    
    if (followKey) {
      return this.follows.delete(followKey);
    }
    return false;
  }

  async getFollowing(userId: string): Promise<string[]> {
    return Array.from(this.follows.values())
      .filter(follow => follow.followerId === userId)
      .map(follow => follow.followingId);
  }

  async getFollowers(userId: string): Promise<string[]> {
    return Array.from(this.follows.values())
      .filter(follow => follow.followingId === userId)
      .map(follow => follow.followerId);
  }

  // Post interactions
  async likePost(userId: string, postId: string): Promise<PostInteraction> {
    const id = randomUUID();
    const interaction: PostInteraction = {
      id,
      userId,
      postId,
      type: 'like',
      createdAt: new Date(),
    };
    this.postInteractions.set(id, interaction);
    
    // Update post likes count
    const post = this.posts.get(postId);
    if (post) {
      post.likes = (post.likes || 0) + 1;
      this.posts.set(postId, post);
    }
    
    return interaction;
  }

  async unlikePost(userId: string, postId: string): Promise<boolean> {
    const interactionKey = Array.from(this.postInteractions.entries()).find(
      ([_, interaction]) => 
        interaction.userId === userId && 
        interaction.postId === postId && 
        interaction.type === 'like'
    )?.[0];
    
    if (interactionKey) {
      this.postInteractions.delete(interactionKey);
      
      // Update post likes count
      const post = this.posts.get(postId);
      if (post && post.likes! > 0) {
        post.likes = post.likes! - 1;
        this.posts.set(postId, post);
      }
      
      return true;
    }
    return false;
  }

  async sharePost(userId: string, postId: string): Promise<PostInteraction> {
    const id = randomUUID();
    const interaction: PostInteraction = {
      id,
      userId,
      postId,
      type: 'share',
      createdAt: new Date(),
    };
    this.postInteractions.set(id, interaction);
    
    // Update post shares count
    const post = this.posts.get(postId);
    if (post) {
      post.shares = (post.shares || 0) + 1;
      this.posts.set(postId, post);
    }
    
    return interaction;
  }

  // Chat operations
  async getChatMessages(userId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(message => message.userId === userId)
      .sort((a, b) => a.createdAt!.getTime() - b.createdAt!.getTime());
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = {
      ...insertMessage,
      id,
      createdAt: new Date(),
    };
    this.chatMessages.set(id, message);
    return message;
  }
}

export const storage = new MemStorage();
