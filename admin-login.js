(() => {
  const form = document.getElementById("loginForm");
  if (!form) return;
  const message = document.getElementById("loginMessage");
  const button = document.getElementById("loginButton");
  const showMessage = (text) => { if (message) message.textContent = text; };
  form.onsubmit = async (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!window.supabase || !window.supabase.createClient) {
      showMessage("Login system load nahi hua. Page refresh karke dobara try karo.");
      return;
    }
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    if (!email || !password) {
      showMessage("Email aur password dono bharo.");
      return;
    }
    button.disabled = true;
    button.textContent = "Checking login…";
    showMessage("Account verify ho raha hai…");
    try {
      const client = window.supabase.createClient(
        "https://sdwukvpgblwlnwhbibic.supabase.co",
        "sb_publishable_H6WRi8GEb67MLbnYFCCtYA_UESFF6zs",
        { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
      );
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!data.user) throw new Error("Account verify nahi hua. Dobara try karo.");
      const { data: profile, error: profileError } = await client
        .from("profiles").select("role").eq("id", data.user.id).maybeSingle();
      if (profileError) throw new Error("Owner permission check failed: " + profileError.message);
      if (profile?.role !== "admin") {
        await client.auth.signOut();
        throw new Error("Is email ko Owner Admin permission nahi mili.");
      }
      showMessage("Owner verified. Dashboard khol raha hai…");
      window.location.replace("admin.html?owner=verified-" + Date.now());
    } catch (error) {
      showMessage("Login failed: " + (error?.message || "Unknown error"));
      button.disabled = false;
      button.textContent = "Login securely";
    }
  };
})();