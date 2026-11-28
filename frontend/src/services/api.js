export async function getHealth() {
  const response = await fetch('/api/health')
  if (!response.ok) throw new Error('API request failed')
  return response.json()
}
