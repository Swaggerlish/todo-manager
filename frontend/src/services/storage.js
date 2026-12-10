const KEYS = {
  THEME: 'todo_manager_theme',
  SESSION: 'todo_manager_session',
  USERS: 'todo_manager_users',
  LISTS_PREFIX: 'todo_manager_lists_',
};

function offsetIsoDate(daysOffset) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function createSeedLists(owner) {
  const ownerEntry = {
    id: owner.id,
    name: owner.name,
    email: owner.email,
    initials: getInitials(owner.name),
    role: 'owner',
  };

  return [
    {
      id: 'sprint',
      name: 'Sprint 1 Launch',
      collaborators: [
        ownerEntry,
        {
          id: 'collab-alex',
          name: 'Alex Rivera',
          email: 'alex@university.edu',
          initials: 'AR',
          role: 'edit',
        },
      ],
      items: [
        {
          id: 'item-1',
          text: 'Finalize product launch checklist',
          done: false,
          due: offsetIsoDate(-2),
        },
        {
          id: 'item-2',
          text: 'Send release notes to teammates',
          done: false,
          due: offsetIsoDate(0),
        },
        {
          id: 'item-3',
          text: 'Review mobile navigation and dark mode contrast',
          done: false,
          due: offsetIsoDate(2),
        },
        {
          id: 'item-4',
          text: 'Prepare weekly progress summary',
          done: false,
          due: '',
        },
        {
          id: 'item-5',
          text: 'Confirm team milestone schedule',
          done: true,
          due: offsetIsoDate(-3),
        },
        {
          id: 'item-6',
          text: 'Archive completed sprint notes',
          done: true,
          due: offsetIsoDate(-4),
        },
      ],
    },
    {
      id: 'errands',
      name: 'Weekend Errands',
      collaborators: [ownerEntry],
      items: [
        {
          id: 'item-7',
          text: 'Pick up espresso beans from roastery',
          done: false,
          due: offsetIsoDate(1),
        },
        {
          id: 'item-8',
          text: 'Drop off dry cleaning before 4 PM',
          done: false,
          due: offsetIsoDate(-1),
        },
        {
          id: 'item-9',
          text: 'Renew transit card',
          done: true,
          due: '',
        },
      ],
    },
    {
      id: 'reading',
      name: 'Reading List',
      collaborators: [ownerEntry],
      items: [
        {
          id: 'item-10',
          text: 'Designing Data-Intensive Applications — Ch. 3',
          done: false,
          due: offsetIsoDate(5),
        },
        {
          id: 'item-11',
          text: 'Refactoring UI — Hierarchy & Spacing',
          done: false,
          due: '',
        },
        {
          id: 'item-12',
          text: 'Web Accessibility Guidelines Overview',
          done: true,
          due: '',
        },
      ],
    },
  ];
}

export const DEFAULT_USER = {
  id: 'user-sami',
  name: 'Sami Amegavi',
  email: 'sami@university.edu',
  password: 'password123',
};

export function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export { KEYS };
