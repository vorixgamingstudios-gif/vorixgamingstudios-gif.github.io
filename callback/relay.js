// Passes TikTok's answer to Vorix Media HQ on this same PC. The destination is fixed and nothing is stored here.
const given = new URLSearchParams(location.search), pass = new URLSearchParams();
for (const name of ["code", "state", "scopes", "error", "error_description"]) if (given.has(name)) pass.set(name, given.get(name));
if (pass.has("state")) {
  const to = "http://127.0.0.1:8800/callback/?" + pass, go = document.getElementById("go");
  history.replaceState(null, "", location.pathname); // keep the one-time code out of the address bar and history
  go.href = to; go.hidden = false;
  document.getElementById("text").textContent = "Taking you back to Media HQ. If nothing happens, press the link below on the PC where Media HQ runs.";
  location.replace(to);
}
