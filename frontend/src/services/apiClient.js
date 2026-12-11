import { KEYS, readJson, removeKey, writeJson } from './storage';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
let refreshPromise;

function apiUrl(path) {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

function getErrorMessage(data, status) {
  if (typeof data === 'string') return data;
  if (data && typeof data === 'object') {
    const messages = Object.entries(data).flatMap(([field, value]) => {
      const entries = Array.isArray(value) ? value : [value];
      const message = entries
        .map((entry) => (typeof entry === 'string' ? entry : JSON.stringify(entry)))
        .join(' ');
      return message
        ? [field === 'detail' || field === 'non_field_errors' ? message : `${field}: ${message}`]
        : [];
    });
    if (messages.length) return messages.join(' ');
  }
  return `The API request failed (${status}).`;
}

async function parseResponse(response) {
  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const error = new Error(getErrorMessage(data, response.status));
    error.status = response.status;
    throw error;
  }
  return data;
}

async function send(path, { method = 'GET', body } = {}, accessToken) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  let response;
  try {
    response = await fetch(apiUrl(path), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the API. Check that the Django server is running.');
  }
  return response;
}

async function refreshTokens() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const tokens = readJson(KEYS.TOKENS, null);
      if (!tokens?.refresh) {
        const error = new Error('Your session has expired. Please sign in again.');
        error.status = 401;
        throw error;
      }

      const response = await send(
        '/auth/refresh/',
        { method: 'POST', body: { refresh: tokens.refresh } },
      );
      const updatedTokens = await parseResponse(response);
      if (!updatedTokens?.access || !updatedTokens?.refresh) {
        throw new Error('The API returned an invalid refresh response.');
      }
      writeJson(KEYS.TOKENS, updatedTokens);
      const savedTokens = readJson(KEYS.TOKENS, null);
      if (
        savedTokens?.access !== updatedTokens.access ||
        savedTokens?.refresh !== updatedTokens.refresh
      ) {
        clearExpiredSession();
        throw new Error('Could not save your renewed session. Please sign in again.');
      }
      return updatedTokens;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

function clearExpiredSession() {
  removeKey(KEYS.TOKENS);
  removeKey(KEYS.SESSION);
  window.dispatchEvent(new Event('todo-manager:session-expired'));
}

export async function apiRequest(path, { method = 'GET', body, authenticated = true } = {}) {
  const options = { method, body };
  const tokens = authenticated ? readJson(KEYS.TOKENS, null) : null;
  let response = await send(path, options, tokens?.access);

  if (response.status === 401 && authenticated) {
    try {
      const updatedTokens = await refreshTokens();
      response = await send(path, options, updatedTokens.access);
    } catch (error) {
      if (error.status === 400 || error.status === 401) {
        clearExpiredSession();
        throw new Error('Your session has expired. Please sign in again.');
      }
      throw error;
    }
  }

  if (response.status === 401 && authenticated) {
    clearExpiredSession();
    throw new Error('Your session has expired. Please sign in again.');
  }
  return parseResponse(response);
}
