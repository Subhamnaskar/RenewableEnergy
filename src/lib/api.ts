/** Calls the accounts API (functions/api). Throws ApiError with a message that is safe to show. */
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

export async function api<T>(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: unknown, keepalive = false, wait = 12_000): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api/${path}`, {
      method,
      keepalive,
      headers: body === undefined ? undefined : { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: keepalive ? undefined : AbortSignal.timeout(wait),
    })
  } catch {
    throw new ApiError(0, 'No connection. Check the internet and try again.')
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.error ?? 'Something went wrong. Please try again.')
  if (data === null) throw new ApiError(0, 'Accounts are not available right now.')
  return data as T
}

export const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Please try again.')

/** Work waiting to be saved online. Each function resolves to true once nothing is waiting. */
const flushers = new Set<() => Promise<boolean>>()
export function onFlush(fn: () => Promise<boolean>) {
  flushers.add(fn)
  return () => void flushers.delete(fn)
}
export const flushAll = async () => (await Promise.all([...flushers].map((f) => f()))).every(Boolean)
