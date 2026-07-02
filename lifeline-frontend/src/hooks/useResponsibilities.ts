import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ApiResponse, Responsibility, ResponsibilityStatus } from '@/types';

export function useResponsibilities(status?: ResponsibilityStatus) {
  return useQuery({
    queryKey: ['responsibilities', status],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Responsibility[]>>(
        '/responsibilities',
        { params: status ? { status } : undefined },
      );
      return res.data.data;
    },
  });
}

interface CreateResponsibilityInput {
  entityId: string;
  title: string;
  type: string;
  priority?: string;
  dueDate: string;
  isRecurring?: boolean;
  recurrenceInterval?: string;
  recurrenceCustomDays?: number;
  estimatedCost?: number;
}

export function useCreateResponsibility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateResponsibilityInput) => {
      const res = await api.post<ApiResponse<Responsibility>>(
        '/responsibilities',
        input,
      );
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['responsibilities'] });
      queryClient.invalidateQueries({ queryKey: ['entities'] });
    },
  });
}

export function useCompleteResponsibility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      actualCost,
      note,
    }: {
      id: string;
      actualCost?: number;
      note?: string;
    }) => {
      const res = await api.post(`/responsibilities/${id}/complete`, {
        actualCost,
        note,
      });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['responsibilities'] });
      queryClient.invalidateQueries({ queryKey: ['entities'] });
    },
  });
}
