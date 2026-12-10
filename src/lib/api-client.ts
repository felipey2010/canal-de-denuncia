export async function apiRequest<T>(
  url: string,
  init?: RequestInit,
  fallbackError = "Não foi possível concluir a operação.",
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    credentials: init?.credentials ?? "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  const body = (await response.json()) as T & { message?: string };

  if (!response.ok) {
    throw new Error(body.message || fallbackError);
  }

  return body;
}

export async function apiBlobRequest(
  url: string,
  init?: RequestInit,
  fallbackError = "Não foi possível baixar o arquivo.",
): Promise<Blob> {
  const response = await fetch(url, {
    ...init,
    credentials: init?.credentials ?? "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const body = (await response.json()) as { message?: string };
    throw new Error(body.message || fallbackError);
  }

  return response.blob();
}
