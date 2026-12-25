export async function accountRequest(path, method = 'GET', data) {
  let response
  try {
    response = await fetch('/api/' + path, {
      method,
      credentials: 'same-origin',
      headers: method === 'GET' ? {} : { 'Content-Type': 'application/json' },
      body: method === 'GET' ? undefined : JSON.stringify(data || {}),
      signal: AbortSignal.timeout(15000),
    })
    const result = await response.json()
    if (response.ok) return result
    throw Object.assign(new Error(result.error), { code: result.error })
  } catch (error) {
    if (error.code && typeof error.code === 'string') throw error
    throw Object.assign(new Error('Account service unavailable'), { code: 'serverError' })
  }
}
