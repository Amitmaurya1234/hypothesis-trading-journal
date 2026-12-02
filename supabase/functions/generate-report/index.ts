import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  )

  const { strategy_id } = await req.json()
  
  // 1. Fetch latest version
  const { data: latest } = await supabase
    .from('strategy_versions')
    .select('*')
    .eq('strategy_id', strategy_id)
    .order('version_no', { ascending: false })
    .single()

  // 2. Mock PDF report generation
  return new Response(JSON.stringify({
    report: `Playbook: ${latest.rules_json}`,
    url: "https://example.com/mock-report.pdf"
  }), { headers: { "Content-Type": "application/json" } })
})