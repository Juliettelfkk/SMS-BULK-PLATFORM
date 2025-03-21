import { Contact } from "./types";

export interface Campagne {
  id?: number;
  name: string;
  description?: string;
  template_id?: number;
  type_id?: number;
  status: 'active' | 'inactive';
  execution_status: 'draft' | 'scheduled' | 'running' | 'completed' | 'failed';
  scheduled_at?: string;
  schedule_type?: 'date' | 'cron';
  cron_expression?: string;
  contacts?: number[] | Contact[];
  contact_groups?: number[];
  contact_files?: File[];
  created_by?: number;
  created_at?: string;
  creator?: {
    id: number;
    name: string;
  };
  template?: {
    id: number;
    name: string;
    type: string;
    content: string;
    language: string;
  };
  type?: {
    id: number;
    name: string;
  };
}

export interface ContactFile {
  id: number;
  name: string;
  original_filename: string;
  type: string;
  mime_type: string;
  size: number;
  total_contacts: number;
  imported_count: number;
  error_message: string | null;
  download_url: string;
  user_id: number;
  created_at: string;
}

export interface CampagneType {
  id? : number;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
  campagnes?: Campagne[];

}