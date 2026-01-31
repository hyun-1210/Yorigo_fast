import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest, getQueryFn } from "@/lib/queryClient";

interface UserProfile {
  id: string;
  userId: string;
  nickname: string | null;
  onboardingCompleted: boolean | null;
  onboardingData: Record<string, any> | null;
  settings: Record<string, any> | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export function useProfile() {
  return useQuery<UserProfile | null>({
    queryKey: ["/api/profile"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });
}

export function useUpdateProfile() {
  return useMutation({
    mutationFn: async (data: Partial<UserProfile>) => {
      return apiRequest("POST", "/api/profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
  });
}

export function useCompleteOnboarding() {
  return useMutation({
    mutationFn: async (onboardingData: Record<string, any>) => {
      return apiRequest("POST", "/api/profile", {
        onboardingCompleted: true,
        onboardingData,
        nickname: onboardingData.nickname || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
    },
  });
}
