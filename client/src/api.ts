export type User = {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  avatarUrl: string | null;
};

/**
 * Ошибка API. `code` — машинный код (например "invalid_credentials"),
 * `fieldErrors` — коды ошибок по полям формы. Текст по коду подставляет i18n (tError),
 * поэтому ошибки отображаются на выбранном языке и меняются вместе с ним.
 */
export class ApiError extends Error {
  code: string;
  status: number;
  fieldErrors: Record<string, string>;

  constructor(code: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(code);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`/api${path}`, {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new ApiError("network", 0);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(data?.code ?? "request_failed", response.status, data?.errors ?? {});
  }

  return data as T;
}

export type Credentials = { email: string; password: string };
export type RegisterPayload = Credentials & { name: string };
export type ProfilePayload = { name: string; email: string; currentPassword?: string };
export type PasswordPayload = { currentPassword: string; newPassword: string };

export const api = {
  me: () => request<{ user: User }>("/auth/me"),
  register: (payload: RegisterPayload) =>
    request<{ user: User }>("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload: Credentials) =>
    request<{ user: User }>("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  logout: () => request<{ ok: boolean }>("/auth/logout", { method: "POST" }),

  updateProfile: (payload: ProfilePayload) =>
    request<{ user: User }>("/profile", { method: "PATCH", body: JSON.stringify(payload) }),
  changePassword: (payload: PasswordPayload) =>
    request<{ ok: boolean }>("/profile/password", { method: "PUT", body: JSON.stringify(payload) }),
  // Картинка уходит «как есть» (бинарное тело), Content-Type берётся у самого файла
  uploadAvatar: (image: Blob) =>
    request<{ user: User }>("/profile/avatar", {
      method: "PUT",
      headers: { "Content-Type": image.type },
      body: image,
    }),
  deleteAvatar: () => request<{ user: User }>("/profile/avatar", { method: "DELETE" }),
};
