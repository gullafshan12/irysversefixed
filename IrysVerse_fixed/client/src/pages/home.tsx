import { useQuery } from '@tanstack/react-query';
import { PostComposer } from '../components/post/post-composer';
import { PostCard } from '../components/post/post-card';
import { Card, CardContent } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';

export default function Home() {
  const { data: posts, isLoading } = useQuery({
    queryKey: ['/api/posts'],
  });

  return (
    <div className="py-6 space-y-6">
      <PostComposer />
      
      <div className="space-y-4" data-testid="posts-feed">
        {isLoading ? (
          // Loading skeletons
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-16 w-full" />
                    <div className="flex space-x-4">
                      <Skeleton className="h-8 w-16" />
                      <Skeleton className="h-8 w-16" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : posts && posts.length > 0 ? (
          posts.map((post: any) => (
            <PostCard key={post.id} post={post} />
          ))
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground" data-testid="text-no-posts">
                No posts yet. Be the first to share something on the datachain!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
