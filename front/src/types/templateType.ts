export interface Template {
  id?: number;
  name: string;
  content: string;
  type: 'static' | 'dynamic';
  language: string;
  character_count: number;
  variables?: any[];
  created_by?: string;
  created_at?: string;
  updated_at?: string;

}

