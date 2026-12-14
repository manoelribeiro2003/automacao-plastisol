// Função para normalizar as urls da api (normaliza base url e endpoint)
export function buildUrl(baseUrl: string, endpoint: string): string {
  const normalizedBaseUrl = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;

  return new URL(endpoint, normalizedBaseUrl).toString();
}
