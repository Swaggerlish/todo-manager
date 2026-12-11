import { KEYS, getInitials, readJson, removeKey, writeJson } from './storage';
import { apiRequest } from './apiClient';

function sanitizeUser(user) {
  const name = user.name || user.email.split('@', 1)[0];
  return {
    id: user.id,
    name,
    email: user.email,
    initials: getInitials(name),
  };
}

function saveSession(response) {
  if (!response.access || !response.refresh) {
    throw new Error('The API did not return authentication tokens.');
  }
  const user = sanitizeUser(response.user || response);
  writeJson(KEYS.TOKENS, { access: response.access, refresh: response.refresh });
  writeJson(KEYS.SESSION, user);
  const savedTokens = readJson(KEYS.TOKENS, null);
  const savedUser = readJson(KEYS.SESSION, null);
  if (
    savedTokens?.access !== response.access ||
    savedTokens?.refresh !== response.refresh ||
    savedUser?.id !== user.id
  ) {
    removeKey(KEYS.TOKENS);
    removeKey(KEYS.SESSION);
    throw new Error('Could not save your session in this browser.');
  }
  return user;
}

export const authService = {
  getSession() {
    const user = readJson(KEYS.SESSION, null);
    const tokens = readJson(KEYS.TOKENS, null);
    if (!user || !tokens?.access || !tokens?.refresh) {
      removeKey(KEYS.SESSION);
      removeKey(KEYS.TOKENS);
      return null;
    }
    return user;
  },

  async signIn({ email, password }) {
    if (!email.trim() || !password) {
      throw new Error('Please enter your email and password.');
    }
    const response = await apiRequest('/auth/login/', {
      method: 'POST',
      body: { email: email.trim().toLowerCase(), password },
      authenticated: false,
    });
    return saveSession(response);
  },

  async signUp({ name, email, password }) {
    if (!email.trim() || !password) {
      throw new Error('Please enter your email and password.');
    }
    const response = await apiRequest('/auth/register/', {
      method: 'POST',
      body: { name: name.trim(), email: email.trim().toLowerCase(), password },
      authenticated: false,
    });
    return saveSession(response);
  },

  async signInWithGitHubCode(code) {
    const response = await apiRequest('/auth/github/exchange/', {
      method: 'POST',
      body: { code },
      authenticated: false,
    });
    return saveSession(response);
  },

  async requestPasswordReset(email) {
    return apiRequest('/auth/password-reset/', {
      method: 'POST',
      body: { email: email.trim().toLowerCase() },
      authenticated: false,
    });
  },

  async confirmPasswordReset({ uid, token, newPassword }) {
    return apiRequest('/auth/password-reset/confirm/', {
      method: 'POST',
      body: { uid, token, new_password: newPassword },
      authenticated: false,
    });
  },

  async signOut() {
    const tokens = readJson(KEYS.TOKENS, null);
    try {
      if (tokens?.refresh) {
        await apiRequest('/auth/me/');
        const currentTokens = readJson(KEYS.TOKENS, tokens);
        await apiRequest('/auth/logout/', {
          method: 'POST',
          body: { refresh: currentTokens.refresh },
        });
      }
    } finally {
      removeKey(KEYS.TOKENS);
      removeKey(KEYS.SESSION);
    }
  },
};
