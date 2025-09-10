import { ChatInterface } from '../components/chat/chat-interface';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Bot, Lightbulb, BarChart3 } from 'lucide-react';

export default function AIChat() {
  return (
    <div className="py-6 space-y-6">
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-gradient-to-br from-secondary to-primary rounded-full flex items-center justify-center">
          <Bot className="w-5 h-5 text-primary-foreground" />
        </div>
        <h2 className="text-2xl font-bold gradient-text" data-testid="page-title">Irys AI</h2>
        <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs">
          Powered by Datachain
        </div>
      </div>

      <ChatInterface />

      {/* AI Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Lightbulb className="w-5 h-5" />
              <span>Content Assistant</span>
            </CardTitle>
            <CardDescription>
              AI-powered writing suggestions and content optimization.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" size="sm" data-testid="button-content-assistant">
              Try it →
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Smart Analytics</span>
            </CardTitle>
            <CardDescription>
              Get insights about your content performance and engagement.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" size="sm" data-testid="button-smart-analytics">
              View insights →
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
