import { pool } from "./pool";

export type UserRow = {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  created_at: Date;
  avatar_updated_at: Date | null;
};

export type PublicUser = {
  id: number;
  name: string;
  email: string;
  createdAt: Date;
  avatarUrl: string | null;
};

// Само изображение здесь не выбирается — только дата его обновления.
// Она нужна, чтобы браузер перезагружал фото после замены (версия в URL).
const USER_SELECT = `
  SELECT u.id, u.name, u.email, u.password_hash, u.created_at, a.updated_at AS avatar_updated_at
  FROM users u
  LEFT JOIN user_avatars a ON a.user_id = u.id
`;

export async function findUserById(id: number): Promise<UserRow | undefined> {
  const { rows } = await pool.query<UserRow>(`${USER_SELECT} WHERE u.id = $1`, [id]);
  return rows[0];
}

export async function findUserByEmail(email: string): Promise<UserRow | undefined> {
  const { rows } = await pool.query<UserRow>(`${USER_SELECT} WHERE u.email = $1`, [email]);
  return rows[0];
}

export function toPublicUser(user: UserRow): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.created_at,
    avatarUrl: user.avatar_updated_at
      ? `/api/profile/avatar?v=${user.avatar_updated_at.getTime()}`
      : null,
  };
}
