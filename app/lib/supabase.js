import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
    'https://rdqqqmcgpjdffjfugdqh.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJkcXFxbWNncGpkZmZqZnVnZHFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4MzU5ODYsImV4cCI6MjA5MTQxMTk4Nn0.0sCcDvX1Y0FXVA3ELth8YCijJpFosqDS4ttP7ocvKic'
)