import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://gdpdnazvggynxirhoyai.supabase.co'
const supabaseKey = 'sb_publishable__fOcmW9RAWWfIpuFC-FdGQ_Rf5hUo-Q'

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  }
})
