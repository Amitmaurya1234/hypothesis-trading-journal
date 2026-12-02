import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  )

  const { experiment_id } = await req.json()
  
  // 1. Fetch experiment protocol
  const { data: protocol } = await supabase
    .from('experiment_protocol_versions')
    .select('*')
    .eq('experiment_id', experiment_id)
    .single()

  // 2. Fetch all trades for experiment
  const { data: trades } = await supabase
    .from('trades')
    .select('*')
    .eq('experiment_id', experiment_id)

  // 3. Simple Expectancy Calc (placeholder logic)
  const results = {
    count: trades?.length ?? 0,
    expectancy: trades?.reduce((acc, t) => acc + (t.r_multiple ?? 0), 0) / (trades?.length || 1),
    timestamp: new Date().toISOString()
  }

  // 4. Save analysis run
  await supabase
    .from('analysis_runs')
    .insert({
      experiment_id,
      dataset_fingerprint: 'v1',
      metrics: results,
      methodology: 'standard_expectancy',
      status: 'completed'
    })

  return new Response(JSON.stringify(results), { headers: { "Content-Type": "application/json" } })
})