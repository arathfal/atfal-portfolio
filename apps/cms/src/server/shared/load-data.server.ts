import '@tanstack/react-start/server-only'
import { isNotFound } from '@tanstack/react-router'

export async function loadData<T>(
  operation: string,
  loader: () => Promise<T>,
): Promise<T> {
  try {
    return await loader()
  } catch (error) {
    if (isNotFound(error)) throw error
    console.error(`${operation} failed:`, error)
    throw new Error('The requested data is temporarily unavailable.')
  }
}
