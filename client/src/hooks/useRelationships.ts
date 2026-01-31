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
