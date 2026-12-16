export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface AuthUser {
  id: string;
  email: string;
  username: string;
}

export interface SessionRow {
  id: string;
  user_id: string;
  game_id: string;
  score: number;
  duration_ms: number;
  level: number;
  meta: Json;
  created_at: string | Date;
}
