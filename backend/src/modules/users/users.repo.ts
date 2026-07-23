import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';
import { db } from '../../db/client.js';
import { users, userProgression } from '../../db/schema.js';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  createdAt: string;
}

export function findUserByEmail(email: string): User | undefined {
  return db.select().from(users).where(eq(users.email, email)).get();
}

export function findUserById(id: string): User | undefined {
  return db.select().from(users).where(eq(users.id, id)).get();
}

export function createUser(input: { email: string; passwordHash: string; displayName: string }): User {
  const id = nanoid();
  db.insert(users).values({ id, ...input }).run();
  db.insert(userProgression).values({ userId: id, totalXp: 0, level: 1, coinBalance: 0 }).run();
  const user = findUserById(id);
  if (!user) throw new Error('Failed to create user');
  return user;
}
