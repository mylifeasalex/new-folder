import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sighmozioqaxuibeplxm.supabase.co';
const supabaseAnonKey = 'sb_publishable_4ZfdcVuhqrwFNv4WZnWKLg_IEQHPGk7';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);