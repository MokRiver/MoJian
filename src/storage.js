function pref(k, v) {
  try {
    if (v == null) return localStorage.getItem("ink." + k);
    localStorage.setItem("ink." + k, v);
  } catch {}
}

export { pref };
