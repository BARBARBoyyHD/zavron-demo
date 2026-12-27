export type ApiResult<T> = {
  ok: boolean;
  status: number;
  data: T | null;
};

/** Thin URL-encoded POST wrapper (file uploads) shared by the panitia console. */
export async function postForm<T>(url: string, form: FormData): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method: "POST",
      body: form,
      credentials: "same-origin",
      cache: "no-store",
    });
    const data = (await response.json().catch(() => null)) as T | null;
    return { ok: response.ok, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

/** Thin JSON POST wrapper shared by the panitia console. status 0 = network failure. */
export async function postJson<T>(url: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "same-origin",
      cache: "no-store",
    });
    const data = (await response.json().catch(() => null)) as T | null;
    return { ok: response.ok, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}
