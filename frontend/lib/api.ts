import type { SearchPayload, SearchResponse, ResultTypes, SearchResult } from './types';

let API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000/api';
if (API_BASE && !API_BASE.startsWith('http://') && !API_BASE.startsWith('https://')) {
  API_BASE = `https://${API_BASE}`;
}

export async function searchResults(classNum: number, payload: SearchPayload): Promise<SearchResponse> {
  const response = await fetch(`${API_BASE}/search/class${classNum}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Search failed');
  }
  return response.json();
}

export async function searchResultsStream(
  classNum: number,
  payload: SearchPayload,
  onResult: (result: SearchResult) => void,
  onComplete: (results: SearchResult[], count: number) => void,
  onError: (message: string) => void,
): Promise<void> {
  const response = await fetch(`${API_BASE}/search/class${classNum}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    onError(errorData.detail || 'Search failed');
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) {
    onError('Failed to read response stream');
    return;
  }

  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const parsed = JSON.parse(line.slice(6));
            if (parsed.type === 'result') {
              onResult(parsed.data);
            } else if (parsed.type === 'complete') {
              onComplete(parsed.results, parsed.count);
            } else if (parsed.type === 'error') {
              onError(parsed.message);
            }
          } catch {
            // skip malformed JSON
          }
        }
      }
    }
  } catch {
    onError('Connection interrupted');
  }
}

export async function getResultTypes(classNum: number, year: string): Promise<ResultTypes> {
  const response = await fetch(`${API_BASE}/get-result-types/${classNum}/${year}`);
  if (!response.ok) throw new Error('Failed to fetch result types');
  return response.json();
}
