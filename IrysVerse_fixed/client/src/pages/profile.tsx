import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppStore } from '../store/app-store';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Camera, Save } from 'lucide-react';
import { apiRequest } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';

export default function Profile() {
  const { user, wallet } = useAppStore();
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState('');
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: userProfile, isLoading } = useQuery({
    queryKey: ['/api/user/profile'],
    enabled: !!wallet,
    onSuccess: (data) => {
      if (data) {
        setUsername(data.username || '');
        setBio(data.bio || '');
        setAvatar(data.avatar || '');
      }
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (profileData: { username?: string; bio?: string; avatar?: string }) => {
      const response = await apiRequest('PATCH', '/api/user/profile', profileData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user/profile'] });
      setIsEditing(false);
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateProfileMutation.mutate({
      username: username.trim() || undefined,
      bio: bio.trim() || undefined,
      avatar: avatar.trim() || undefined,
    });
  };

  if (!wallet) {
    return (
      <div className="py-6">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground" data-testid="text-no-wallet">
              Connect your wallet to view and edit your profile
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="py-6">
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">Loading profile...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const displayName = username || `${wallet.address.slice(0, 6)}...${wallet.address.slice(-4)}`;

  return (
    <div className="py-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span data-testid="page-title">Profile</span>
            <Button
              variant={isEditing ? "outline" : "default"}
              onClick={() => setIsEditing(!isEditing)}
              data-testid="button-edit-profile"
            >
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Avatar Section */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Avatar className="w-20 h-20">
                <AvatarImage src={avatar} />
                <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-primary-foreground text-lg">
                  {displayName[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              {isEditing && (
                <Button
                  size="icon"
                  variant="secondary"
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full"
                  data-testid="button-change-avatar"
                >
                  <Camera className="w-4 h-4" />
                </Button>
              )}
            </div>
            <div>
              <h3 className="text-xl font-semibold" data-testid="text-display-name">
                {displayName}
              </h3>
              <p className="text-muted-foreground" data-testid="text-wallet-address">
                {wallet.address}
              </p>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-sm bg-primary/20 text-primary px-2 py-1 rounded-full">
                  {wallet.chain.toUpperCase()}
                </span>
                <span className="text-sm text-muted-foreground" data-testid="text-wallet-balance">
                  {wallet.balance} {wallet.chain === 'ethereum' ? 'ETH' : 'SOL'}
                </span>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                disabled={!isEditing}
                data-testid="input-username"
              />
            </div>

            <div>
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself..."
                disabled={!isEditing}
                rows={3}
                data-testid="textarea-bio"
              />
            </div>

            <div>
              <Label htmlFor="avatar">Avatar URL</Label>
              <Input
                id="avatar"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                disabled={!isEditing}
                data-testid="input-avatar"
              />
            </div>

            {isEditing && (
              <Button
                onClick={handleSave}
                disabled={updateProfileMutation.isPending}
                className="w-full"
                data-testid="button-save-profile"
              >
                <Save className="w-4 h-4 mr-2" />
                {updateProfileMutation.isPending ? 'Saving...' : 'Save Profile'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Profile Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold" data-testid="stat-posts">0</p>
            <p className="text-muted-foreground text-sm">Posts</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold" data-testid="stat-following">0</p>
            <p className="text-muted-foreground text-sm">Following</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold" data-testid="stat-followers">0</p>
            <p className="text-muted-foreground text-sm">Followers</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
