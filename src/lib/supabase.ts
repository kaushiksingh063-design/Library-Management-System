import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string | null;
  description: string;
  category: string;
  quantity: number;
  available_quantity: number;
  cover_url: string;
  created_at: string;
  updated_at: string;
}

export interface IssuedBook {
  id: string;
  book_id: string;
  user_id: string;
  issued_date: string;
  due_date: string;
  returned_date: string | null;
  status: 'issued' | 'returned' | 'overdue';
  created_at: string;
  books?: Book;
}

export interface UserProfile {
  id: string;
  email: string;
}
