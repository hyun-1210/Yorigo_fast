import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest, getQueryFn } from "@/lib/queryClient";
import { RelationshipGroup, Notification, UpcomingEvent, Person } from "@/lib/data";

interface ApiRelationshipGroup {
  id: string;
  name: string;
  percent: number;
  satisfaction: number;
  color: string;
  subCategories: Array<{
    id: string;
    name: string;
    members: Person[];
  }>;
  members: Person[];
}

export function useRelationships() {
  return useQuery<ApiRelationshipGroup[] | null>({
    queryKey: ["/api/relationships"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });
}

export function useNotifications() {
  return useQuery<Notification[] | null>({
    queryKey: ["/api/notifications"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });
}

export function useEvents() {
  return useQuery<UpcomingEvent[] | null>({
    queryKey: ["/api/events"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });
}

export function usePerson(personId: string) {
  return useQuery<Person | null>({
    queryKey: ["/api/people", personId],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!personId,
  });
}

export function useUpdatePerson() {
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Person> }) => {
      return apiRequest("PUT", `/api/people/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/relationships"] });
      queryClient.invalidateQueries({ queryKey: ["/api/people"] });
    },
  });
}

export function useCreatePerson() {
  return useMutation({
    mutationFn: async (data: {
      groupId: string;
      subCategoryId?: string | null;
      name: string;
      role?: string;
      satisfaction?: number;
      goal?: 'minimal' | 'casual' | 'regular' | 'close' | 'priority';
    }) => {
      const res = await apiRequest("POST", "/api/people", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/relationships"] });
      queryClient.invalidateQueries({ queryKey: ["/api/people"] });
    },
  });
}

export function useDeletePerson() {
  return useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/people/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/relationships"] });
      queryClient.invalidateQueries({ queryKey: ["/api/people"] });
    },
  });
}

export function useMarkNotificationRead() {
  return useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PUT", `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });
}

export function useSeedDemoData() {
  return useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/seed-demo");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/relationships"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/events"] });
    },
  });
}

// Chat Session Types
export interface ChatSession {
  id: string;
  userId: string;
  personId?: string | null;
  groupId?: string | null;
  preview?: string | null;
  starred?: boolean | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: string | null;
}

export function useChatSessions() {
  return useQuery<ChatSession[] | null>({
    queryKey: ["/api/chat-sessions"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });
}

export function useChatSession(sessionId: string) {
  return useQuery<{ session: ChatSession; messages: ChatMessage[] } | null>({
    queryKey: ["/api/chat-sessions", sessionId],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!sessionId,
  });
}

export function useCreateChatSession() {
  return useMutation<ChatSession, Error, { personId?: string; groupId?: string; preview?: string }>({
    mutationFn: async (data) => {
      const res = await apiRequest("POST", "/api/chat-sessions", data);
      return res.json() as Promise<ChatSession>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat-sessions"] });
    },
  });
}

export function useUpdateChatSession() {
  return useMutation<ChatSession, Error, { id: string; data: Partial<ChatSession> }>({
    mutationFn: async ({ id, data }) => {
      const res = await apiRequest("PATCH", `/api/chat-sessions/${id}`, data);
      return res.json() as Promise<ChatSession>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat-sessions"] });
    },
  });
}

export function useDeleteChatSession() {
  return useMutation<Response, Error, string>({
    mutationFn: async (id) => {
      return apiRequest("DELETE", `/api/chat-sessions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat-sessions"] });
    },
  });
}

export function useCreateChatMessage() {
  return useMutation<ChatMessage, Error, { sessionId: string; role: 'user' | 'assistant'; content: string }>({
    mutationFn: async ({ sessionId, role, content }) => {
      const res = await apiRequest("POST", `/api/chat-sessions/${sessionId}/messages`, { role, content });
      return res.json() as Promise<ChatMessage>;
    },
  });
}
