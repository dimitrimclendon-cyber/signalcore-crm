import { createClient, SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (Vercel project settings, or .env.local for local work)."
    );
  }
  client = createClient(url, key);
  return client;
}

// Lazy client: nothing is created until it is first used, so a missing
// environment variable can no longer crash the build at import time. Existing
// `import { supabase } from "@/lib/supabase"` code keeps working unchanged.
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const c = getClient();
    const value = (c as any)[prop];
    return typeof value === "function" ? value.bind(c) : value;
  },
});

// Types for database tables
export interface Contractor {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  address: string;
  tier: "feed" | "priority" | "executive";
  monthly_fee: number;
  status: "prospect" | "active" | "churned";
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  owner_name: string;
  owner_phone: string;
  owner_email: string;
  building_sqft: number;
  year_built: number;
  poc_score: number;
  status:
    | "available"
    | "contacted"
    | "qualified"
    | "proposal"
    | "assigned"
    | "sold"
    | "contracted"
    | "dead";
  assigned_to: string | null;
  source: string;
  raw_data: any;
  created_at: string;
  contracted_by?: string | null; // "ours" or contractor name
  dead_reason?: string | null; // Why lead became dead
}

export interface Deal {
  id: string;
  contractor_id: string;
  lead_id: string | null;
  deal_type: "subscription" | "lead_sale" | "success_fee";
  amount: number;
  status: "pending" | "active" | "paid" | "cancelled";
  paid_at: string | null;
  notes: string;
  created_at: string;
}

export interface Activity {
  id: string;
  contractor_id: string | null;
  lead_id: string | null;
  deal_id: string | null;
  action: string;
  details: string;
  created_at: string;
}
