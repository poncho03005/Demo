import { apiRequest } from './client';

export interface Activity {
  id: string;
  sportType: 'running' | 'swimming' | 'cycling' | 'other';
  distanceMeters: number;
  durationSeconds: number;
  avgHeartRate: number | null;
  startTime: string;
  xpAwarded: number;
  coinsAwarded: number;
}

export function fetchActivities() {
  return apiRequest<{ activities: Activity[] }>('/activities');
}

export function fetchActivity(id: string) {
  return apiRequest<{ activity: Activity }>(`/activities/${id}`);
}

export interface ProgressionResponse {
  level: number;
  totalXp: number;
  currentLevelFloorXp: number;
  nextLevelXp: number;
  xpIntoLevel: number;
  xpNeededForNextLevel: number;
  coinBalance: number;
}

export function fetchProgression() {
  return apiRequest<ProgressionResponse>('/me/progression');
}
