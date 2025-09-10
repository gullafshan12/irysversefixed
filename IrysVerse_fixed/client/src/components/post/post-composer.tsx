import { useState, useEffect } from 'react';
import { useAppStore } from '../../store/app-store';
import { useIrys } from '../../hooks/use-irys';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Card, CardContent } from '../ui/card';
import { Image } from 'lucide-react';

export function PostComposer() {
  const [content, setContent] = useState('');
  const { user } = useAppStore();
  const { estimatedCost, estimateCost, publishPost, isPublishing } = useIrys();

  useEffect(() => {
    if (content.trim()) {
      estimateCost(content);
    }
  }, [content, estimateCost]);

  const handlePost = () => {
    if (!content.trim() || !user) return;
    
    publishPost({
      content: content.trim(),
    });
    
    setContent('');
  };

  if (!user) {
    return (
      <Card className="glassmorphism">
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">
            Connect your wallet to start posting
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glassmorphism">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
            <span className="text-primary-foreground font-semibold" data-testid="text-user-initials">
              {user.username ? user.username[0].toUpperCase() : 'U'}
            </span>
          </div>
          
          <div className="flex-1 space-y-4">
            <Textarea
              placeholder="What's happening on the datachain?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="resize-none bg-input border-border"
              rows={3}
              maxLength={500}
              data-testid="textarea-post-content"
            />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button variant="ghost" size="icon" data-testid="button-upload-media">
                  <Image className="w-5 h-5" />
                </Button>
                
                <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                  <span>{content.length}/500</span>
                  <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded-full" data-testid="text-estimated-cost">
                    Cost: {estimatedCost} IRYS
                  </span>
                </div>
              </div>
              
              <Button
                onClick={handlePost}
                disabled={!content.trim() || isPublishing}
                data-testid="button-publish-post"
              >
                {isPublishing ? 'Publishing...' : 'Post Instantly'}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
