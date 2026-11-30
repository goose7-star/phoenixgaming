import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { LoginInput, Me, Profile, ProfileStub, RegisterInput, UpdateProfileInput } from '@phoenix/shared';
import { api, ApiError } from './api';

export interface Session {
  me: Me;
  profile: Profile;
}
export type ProfileResult = Profile | ProfileStub;

export const queryKeys = {
  me: ['me'] as const,
  profiles: ['profile'] as const,
  profile: (username: string) => ['profile', username.toLowerCase()] as const,
};

/** The signed-in session, or null when signed out. 401 is an answer, not an error. */
export function useMe() {
  return useQuery<Session | null>({
    queryKey: queryKeys.me,
    queryFn: async () => {
      try {
        return await api<Session>('/auth/me');
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    retry: false,
    staleTime: 60_000,
  });
}

export function isRestricted(p: ProfileResult): p is ProfileStub {
  return 'restricted' in p && p.restricted === true;
}

export function useProfile(username: string) {
  return useQuery<ProfileResult>({
    queryKey: queryKeys.profile(username),
    queryFn: async () => (await api<{ profile: ProfileResult }>(`/profiles/${encodeURIComponent(username)}`)).profile,
    enabled: username.length > 0,
  });
}

function useSessionSetter() {
  const qc = useQueryClient();
  return (session: Session) => {
    qc.setQueryData(queryKeys.me, session);
    qc.setQueryData(queryKeys.profile(session.profile.username), session.profile);
    // Other cached profiles carry viewer-dependent fields (isSelf, visibility): refetch them.
    void qc.invalidateQueries({ queryKey: queryKeys.profiles });
  };
}

export function useLogin() {
  const setSession = useSessionSetter();
  return useMutation({
    mutationFn: (input: LoginInput) => api<Session>('/auth/login', { method: 'POST', body: input }),
    onSuccess: setSession,
  });
}

export function useRegister() {
  const setSession = useSessionSetter();
  return useMutation({
    mutationFn: (input: RegisterInput) => api<Session>('/auth/register', { method: 'POST', body: input }),
    onSuccess: setSession,
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api<void>('/auth/logout', { method: 'POST' }),
    onSettled: () => {
      qc.setQueryData(queryKeys.me, null);
      qc.removeQueries({ queryKey: queryKeys.profiles });
    },
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateProfileInput) =>
      (await api<{ profile: Profile }>('/me/profile', { method: 'PATCH', body: input })).profile,
    onSuccess: (profile) => {
      qc.setQueryData<Session | null>(queryKeys.me, (prev) => (prev ? { ...prev, profile } : prev));
      qc.setQueryData(queryKeys.profile(profile.username), profile);
    },
  });
}
