import { requireSupabase } from "../supabase";

export async function generateTestCases(payload) {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke("generate-test-cases", {
    body: payload,
  });

  if (error) {
    throw error;
  }

  return data;
}
