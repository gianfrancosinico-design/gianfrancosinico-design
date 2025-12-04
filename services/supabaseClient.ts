import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ffbprvsqlyttrqnefbms.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmYnBydnNxbHl0dHJxbmVmYm1zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxNzIyODIsImV4cCI6MjA3OTc0ODI4Mn0.Ym4gs5FGO0oAEk53g0MxZ87Z5HABOkzuEZhHNlYpXxQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
