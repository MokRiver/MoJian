function pref(k: string, v?: string | number) {
  try {
    if (v == null) return localStorage.getItem("ink." + k);
    localStorage.setItem("ink." + k, String(v));
  } catch {}
}

export { pref };
