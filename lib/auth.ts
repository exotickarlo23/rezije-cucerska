export const AUTH_COOKIE = "rezije_auth";

/** Vrijednost kolačića: SHA-256 lozinke (lozinka se nikad ne sprema u kolačić). */
export async function authToken(password: string) {
  const data = new TextEncoder().encode(`rezije-cucerska:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}
