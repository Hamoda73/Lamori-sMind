console.log("LUMA ENV CHECK:", {
  url: import.meta.env.VITE_SUPABASE_URL,
  keyLoaded: Boolean(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY),
  mode: import.meta.env.MODE,
})