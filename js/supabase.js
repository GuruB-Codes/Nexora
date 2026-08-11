// ============================================================
// NEXORA SUPABASE CONFIG
// ============================================================

const SUPABASE_URL =
    "https://idqvokdowpfmzkdvoosf.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlkcXZva2Rvd3BmbXprZHZvb3NmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY0MjczNzYsImV4cCI6MjEwMjAwMzM3Nn0.g0Su6qL3qJJEN5XmKeUTlgIJFCfXEbVrGROzFncFqA8";

const supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );

console.log(
    "Nexora Supabase client initialized"
);