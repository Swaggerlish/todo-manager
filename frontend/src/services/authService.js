import { DEFAULT_USER, KEYS, getInitials, readJson, removeKey, writeJson } from './storage';

function getUsers() {
  const users = readJson(KEYS.USERS, null);
  if (Array.isArray(users) && users.length > 0) {
    return users;
  }
  const seeded = [DEFAULT_USER];
  writeJson(KEYS.USERS, seeded);
  return seeded;
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    initials: getInitials(user.name),
  };
}

export const authService = {
  getSession() {
    return readJson(KEYS.SESSION, null);
  },

  async signIn({ email, password }) {
    const identifier = email.trim().toLowerCase();
    if (!identifier || !password.trim()) {
      throw new Error('Please enter both your email or username and password.');
    }

    const users = getUsers();
    const match = users.find((u) => u.email.toLowerCase() === identifier);
    if (!match || match.password !== password) {
      throw new Error('Incorrect credentials. Please check your email/username and password.');
    }

    const sessionUser = sanitizeUser(match);
    writeJson(KEYS.SESSION, sessionUser);
    return sessionUser;
  },

  async signUp({ name, email, password }) {
    const trimmedName = (name || '').trim();
    const identifier = email.trim().toLowerCase();

    if (!identifier || !password.trim()) {
      throw new Error('Please enter both an email or username and a password.');
    }

    if (identifier.length < 3) {
      throw new Error('Email or username must be at least 3 characters.');
    }

    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters long.');
    }

    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === identifier)) {
      throw new Error('An account with this email or username already exists. Try signing in instead.');
    }

    const inferredName =
      trimmedName ||
      identifier
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    const newUser = {
      id: `user-${Date.now()}`,
      name: inferredName,
      email: identifier,
      password,
    };

    writeJson(KEYS.USERS, [...users, newUser]);
    const sessionUser = sanitizeUser(newUser);
    writeJson(KEYS.SESSION, sessionUser);
    return sessionUser;
  },

  async signInWithProvider(provider) {
    const users = getUsers();
    const fallback = users[0] || DEFAULT_USER;
    const sessionUser = sanitizeUser({
      ...fallback,
      name: provider === 'github' ? 'Sami Amegavi' : fallback.name,
    });
    writeJson(KEYS.SESSION, sessionUser);
    return sessionUser;
  },

  async signOut() {
    removeKey(KEYS.SESSION);
  },
};
