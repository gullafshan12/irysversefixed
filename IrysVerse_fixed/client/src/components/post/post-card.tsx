import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { MessageCircle, Heart, Share } from 'lucide-react';
import { apiRequest } from '../../lib/queryClient';
import { useToast } from '../../hooks/use-toast';

interface PostCardProps {
  post: {
    id: string;
    content: string;
    author: {
      username?: string;
      address: string;
    };
    likes: number;
    replies: number;
    shares: number;
    createdAt: string;
    dataId?: string;
  };
}

export function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const likeMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', `/api/posts/${post.id}/like`, {});
    },
    onSuccess: () => {
      setIsLiked(!isLiked);
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    },
    onError: (error: any) => {
      toast({
        title: "Action Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return `${diffInSeconds}s`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    return `${Math.floor(diffInSeconds / 86400)}d`;
  };

  const displayName = post.author.username || 
    `${post.author.address.slice(0, 6)}...${post.author.address.slice(-4)}`;

  return (
    <Card className="hover:bg-muted/50 transition-colors">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <div className="w-10 h-10 bg-gradient-to-br from-accent to-primary rounded-full flex items-center justify-center">
            <span className="text-primary-foreground font-semibold text-sm" data-testid={`text-author-initials-${post.id}`}>
              {displayName[0].toUpperCase()}
            </span>
          </div>
          
          <div className="flex-1 space-y-3">
            <div className="flex items-center space-x-2">
              <span className="font-semibold" data-testid={`text-author-name-${post.id}`}>
                {displayName}
              </span>
              <span className="text-muted-foreground text-sm" data-testid={`text-post-time-${post.id}`}>
                {getTimeAgo(post.createdAt)}
              </span>
              {post.dataId && (
                <>
                  <div className="w-1 h-1 bg-green-500 rounded-full"></div>
                  <span className="text-xs text-green-400">Verified on Irys</span>
                </>
              )}
            </div>
            
            <p className="text-foreground" data-testid={`text-post-content-${post.id}`}>
              {post.content}
            </p>
            
            <div className="flex items-center space-x-6 pt-2">
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-accent transition-colors h-8 px-2"
                data-testid={`button-reply-${post.id}`}
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                <span className="text-sm">{post.replies}</span>
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className={`transition-colors h-8 px-2 ${
                  isLiked 
                    ? 'text-red-500 hover:text-red-600' 
                    : 'text-muted-foreground hover:text-red-500'
                }`}
                onClick={() => likeMutation.mutate()}
                disabled={likeMutation.isPending}
                data-testid={`button-like-${post.id}`}
              >
                <Heart className={`w-4 h-4 mr-2 ${isLiked ? 'fill-current' : ''}`} />
                <span className="text-sm">{post.likes + (isLiked ? 1 : 0)}</span>
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-primary transition-colors h-8 px-2"
                data-testid={`button-share-${post.id}`}
              >
                <Share className="w-4 h-4 mr-2" />
                <span className="text-sm">{post.shares}</span>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
