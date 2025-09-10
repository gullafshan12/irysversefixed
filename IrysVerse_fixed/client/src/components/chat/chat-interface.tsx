import { useState, useRef, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { Bot, Send, User } from 'lucide-react';
import { apiRequest } from '../../lib/queryClient';
import { useAppStore } from '../../store/app-store';
import { useToast } from '../../hooks/use-toast';

interface ChatMessage {
  id: string;
  message: string;
  response?: string;
  createdAt: string;
  isUser: boolean;
}

export function ChatInterface() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { user } = useAppStore();
  const { toast } = useToast();

  // Load chat history
  const { data: chatHistory } = useQuery({
    queryKey: ['/api/chat/messages'],
    enabled: !!user,
  });

  useEffect(() => {
    if (chatHistory) {
      const formattedMessages: ChatMessage[] = [];
      
      chatHistory.forEach((msg: any) => {
        formattedMessages.push({
          id: `${msg.id}-user`,
          message: msg.message,
          createdAt: msg.createdAt,
          isUser: true,
        });
        
        if (msg.response) {
          formattedMessages.push({
            id: `${msg.id}-ai`,
            message: msg.response,
            createdAt: msg.createdAt,
            isUser: false,
          });
        }
      });
      
      setMessages(formattedMessages);
    }
  }, [chatHistory]);

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest('POST', '/api/chat/send', { message });
      return response.json();
    },
    onSuccess: (data) => {
      // Add user message
      const userMessage: ChatMessage = {
        id: `${data.id}-user`,
        message: data.message,
        createdAt: data.createdAt,
        isUser: true,
      };
      
      // Add AI response
      const aiMessage: ChatMessage = {
        id: `${data.id}-ai`,
        message: data.response,
        createdAt: data.createdAt,
        isUser: false,
      };
      
      setMessages(prev => [...prev, userMessage, aiMessage]);
      setMessage('');
    },
    onError: (error: any) => {
      toast({
        title: "Message Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    if (!message.trim() || !user) return;
    sendMessageMutation.mutate(message.trim());
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    // Scroll to bottom when new messages are added
    if (scrollAreaRef.current) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages]);

  if (!user) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">
            Connect your wallet to start chatting with Irys AI
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-96">
      <CardHeader className="p-4 border-b border-border bg-muted/50">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full performance-indicator"></div>
          <span className="text-sm text-muted-foreground" data-testid="text-ai-status">
            AI Assistant ready • Data stored on Irys
          </span>
        </div>
      </CardHeader>

      <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
        <div className="space-y-4" data-testid="chat-messages-container">
          {messages.length === 0 && (
            <div className="flex items-start space-x-3 chat-bubble">
              <div className="w-8 h-8 bg-gradient-to-br from-secondary to-primary rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="bg-muted p-3 rounded-lg max-w-sm">
                <p className="text-sm">
                  Hello! I'm your Irys AI assistant. I can help you with blockchain questions, content creation, and navigating the datachain. How can I assist you today?
                </p>
              </div>
            </div>
          )}
          
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 chat-bubble ${
                msg.isUser ? 'justify-end' : ''
              }`}
              data-testid={`message-${msg.id}`}
            >
              {msg.isUser ? (
                <>
                  <div className="bg-primary p-3 rounded-lg max-w-md">
                    <p className="text-sm text-primary-foreground">{msg.message}</p>
                  </div>
                  <div className="w-8 h-8 bg-gradient-to-br from-accent to-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-primary-foreground" />
                  </div>
                </>
              ) : (
                <>
                  <div className="w-8 h-8 bg-gradient-to-br from-secondary to-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div className="bg-muted p-3 rounded-lg max-w-md">
                    <p className="text-sm">{msg.message}</p>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about Irys, blockchain, or social features..."
            disabled={sendMessageMutation.isPending}
            data-testid="input-chat-message"
          />
          <Button
            onClick={handleSend}
            disabled={!message.trim() || sendMessageMutation.isPending}
            size="icon"
            data-testid="button-send-message"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
