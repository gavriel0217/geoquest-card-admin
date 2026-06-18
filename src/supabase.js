import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://grvcaismbrtbcnwnstcu.supabase.co'
const supabaseKey = 'sb_publishable_o--ioLg1d1IBVK_lNU5CKQ_FrN1Yeu_'

export const supabase = createClient(supabaseUrl, supabaseKey)