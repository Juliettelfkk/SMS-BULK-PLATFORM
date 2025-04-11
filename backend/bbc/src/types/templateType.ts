

export interface Template {
  id?: number;
  name: string;
  content: string;
  type: 'static' | 'dynamic';
  language: string;
  character_count?: number;
  variables?: Record<string, any>; 
  created_by?: string;
  created_email?: string; 
  created_at?: string;
  updated_at?: string;
}
