const base = (import.meta.env.VITE_API_URL || "http://localhost:3021/api").replace(/\/$/, "")

export async function api(path, options = {}) {
  const token = sessionStorage.getItem("session")
  const headers = new Headers(options.headers)
  if (token) headers.set("Authorization", "Bearer " + token)
  const response = await fetch(base + path, { ...options, headers }).catch(() => {
    alert("Cannot reach GearGuard. Check your connection and API address.")
    throw new Error("API unavailable")
  })
  if (!response.ok && !["/users","/login","/check-email","/reset-password"].includes(path)) {
    if (response.status === 401) {
      sessionStorage.removeItem("session")
      window.location.replace("/loginpage")
    } else {
      alert((await response.json().catch(() => null))?.message || "Request failed")
    }
    throw new Error("HTTP " + response.status)
  }
  return response
}
