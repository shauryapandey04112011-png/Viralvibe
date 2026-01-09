import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bcrgqtxatostioaycqrb.supabase.co';
const supabaseAnonKey = 'sb_publishable_Qyd3OlA-T_69EyFlLWDsTA_YVpnz-M8';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);