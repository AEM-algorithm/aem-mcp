type BackendEnvelope = {
  status?: string;
  data?: unknown;
  message?: string;
};

export function normalizeBackendResponse(body: unknown): unknown {
  if (!body || typeof body !== 'object') {
    return body;
  }

  const envelope = body as BackendEnvelope;
  if (envelope.status === 'success' && 'data' in envelope) {
    return envelope.data;
  }

  return body;
}

export function extractBackendErrorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== 'object') {
    return fallback;
  }

  const record = body as { message?: string; error?: string };
  return record.message ?? record.error ?? fallback;
}

/** Keeps only the listed fields; a response that is not a plain object yields no data. */
export function pickResponseFields(
  response: unknown,
  fields: readonly string[],
): Record<string, unknown> {
  if (!response || typeof response !== 'object' || Array.isArray(response)) {
    return {};
  }

  const record = response as Record<string, unknown>;
  return Object.fromEntries(
    fields.filter((field) => record[field] !== undefined).map((field) => [field, record[field]]),
  );
}
