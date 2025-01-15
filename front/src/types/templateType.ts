export interface Template {
  id?: number; 
  name: string;
  content: string;
  type: 'static' | 'dynamic';
  language: string;
  character_count: number;
  variables?: Record<string, any>;
  //Must be an object with string keys , the values can be any type
  created_by?: string;
  created_at?: string;
  updated_at?: string;

}

