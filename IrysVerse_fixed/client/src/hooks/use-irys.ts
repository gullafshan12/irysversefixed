import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { irysService } from '../services/irys-service';
import { PostData } from '../types';
import { apiRequest } from '../lib/queryClient';
import { useToast } from './use-toast';

export function useIrys() {
  const [estimatedCost, setEstimatedCost] = useState('0.000');
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const estimateCost = async (content: string) => {
    try {
      const cost = await irysService.getDataPrice(content);
      setEstimatedCost(cost);
    } catch (error) {
      console.error('Failed to estimate cost:', error);
    }
  };

  const publishPostMutation = useMutation({
    mutationFn: async (postData: PostData) => {
      // Upload to Irys first
      const irysResult = await irysService.uploadPost(postData);
      
      // Then save to our database
      const response = await apiRequest('POST', '/api/posts', {
        ...postData,
        dataId: irysResult.id,
      });
      
      return { irysResult, post: await response.json() };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      toast({
        title: "Post Published",
        description: "Your post has been published to the datachain",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Publishing Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const uploadMediaMutation = useMutation({
    mutationFn: async (file: File) => {
      return await irysService.uploadMedia(file);
    },
    onError: (error: any) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    estimatedCost,
    estimateCost,
    publishPost: publishPostMutation.mutate,
    isPublishing: publishPostMutation.isPending,
    uploadMedia: uploadMediaMutation.mutate,
    isUploadingMedia: uploadMediaMutation.isPending,
  };
}
