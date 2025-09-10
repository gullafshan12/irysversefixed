import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Search as SearchIcon, TrendingUp } from 'lucide-react';

export default function Search() {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: trendingTopics } = useQuery({
    queryKey: ['/api/trending'],
  });

  const { data: suggestedUsers } = useQuery({
    queryKey: ['/api/users/suggested'],
  });

  const mockTrending = [
    { tag: '#DatachainRevolution', posts: '12.5K' },
    { tag: '#AI100kTPS', posts: '8.9K' },
    { tag: '#DecentralizedSocial', posts: '6.2K' },
  ];

  const mockUsers = [
    { id: '1', username: 'irys_builder', address: '0x1234...5678' },
    { id: '2', username: 'blockchain_dev', address: '0x9876...1234' },
  ];

  return (
    <div className="py-6 space-y-6">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold" data-testid="page-title">Discover</h2>
        
        {/* Search Bar */}
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search IrysVerse..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>
        
        {/* Trending Topics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Trending on IrysVerse</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(trendingTopics || mockTrending).map((topic: any, index: number) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium" data-testid={`trending-tag-${index}`}>
                      {topic.tag}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid={`trending-posts-${index}`}>
                      {topic.posts} posts
                    </p>
                  </div>
                  <div className="w-2 h-2 bg-primary rounded-full performance-indicator"></div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Suggested Users */}
        <Card>
          <CardHeader>
            <CardTitle>Who to follow</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(suggestedUsers || mockUsers).map((user: any) => (
                <div key={user.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                      <span className="text-primary-foreground font-semibold text-sm">
                        {user.username?.[0]?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium" data-testid={`user-name-${user.id}`}>
                        {user.username || `${user.address.slice(0, 6)}...${user.address.slice(-4)}`}
                      </p>
                      <p className="text-sm text-muted-foreground" data-testid={`user-address-${user.id}`}>
                        @{user.username || user.address.slice(0, 8)}
                      </p>
                    </div>
                  </div>
                  <Button size="sm" data-testid={`button-follow-${user.id}`}>
                    Follow
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
