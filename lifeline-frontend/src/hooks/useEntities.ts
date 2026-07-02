import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ApiResponse, Entity } from '@/types';

export function useEntities() {
  return useQuery({
    queryKey: ['entities'],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Entity[]>>('/entities');
      return res.data.data;
    },
  });
}

export function useEntity(id: string | undefined) {
  return useQuery({
    queryKey: ['entities', id],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Entity>>(`/entities/${id}`);
      return res.data.data;
    },
    enabled: !!id,
  });
}

interface CreateEntityInput {
  name: string;
  categoryId: string;
  description?: string;
}

export function useCreateEntity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateEntityInput) => {
      const res = await api.post<ApiResponse<Entity>>('/entities', input);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entities'] });
    },
  });
}

export function useDeleteEntity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/entities/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entities'] });
    },
  });
}
