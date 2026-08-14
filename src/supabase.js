// Supabase configuration
//
// Credentials are read from environment variables in .env (see .env.example).
// Fill in the real values there — Project Settings -> API in the Supabase
// Dashboard — then restart `npm run dev`.

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const missing = !supabaseUrl || !supabaseAnonKey
const placeholder = supabaseUrl?.includes('your-project-ref') || supabaseAnonKey?.includes('your-anon')

if (missing || placeholder) {
  throw new Error(
    '[supabase] Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env ' +
      '(see .env.example), then restart `npm run dev`.',
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
