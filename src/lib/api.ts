export class ApiError extends Error {
  constructor(message: string, readonly field?: string) {
    super(message);
  }
}

export async function requestJson<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options);
  const data = await response.json();
  if (!response.ok) throw new ApiError(data.error.message, data.error.field);
  return data;
}
