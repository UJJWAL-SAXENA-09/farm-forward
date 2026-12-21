export type User = {
  _id?: string;
  userName: string;
  email: string;
  phone: string;
  address?: string[];
  usertype?: string;
};

type Envelope = { success?: boolean; message?: string; error?: unknown };

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch("/api/v1" + path, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "Cannot reach the account API. Start MongoDB and the Node server, then try again.",
    );
  }
  const body = (await response.json().catch(() => ({}))) as Envelope;
  if (!response.ok || body.success === false) {
    throw new Error(
      body.message || "The request could not be completed. Please try again.",
    );
  }
  return body as T;
}

export const api = {
  health: () => request<{ message: string }>("/test/test-json"),
  register: (body: object) =>
    request<Envelope>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  profile: (token: string) =>
    request<{ user_withouID: User }>("/user/getUser", {}, token),
  updateProfile: (token: string, body: object) =>
    request<{ user_withouID: User }>(
      "/user/updateUser",
      { method: "POST", body: JSON.stringify(body) },
      token,
    ),
  changePassword: (token: string, oldPassword: string, newPassword: string) =>
    request<Envelope>(
      "/user/updatePassword",
      { method: "POST", body: JSON.stringify({ oldPassword, newPassword }) },
      token,
    ),
  resetPassword: (body: object) =>
    request<Envelope>("/user/resetPassword", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  deleteAccount: (token: string, email: string) =>
    request<Envelope>(
      "/user/deleteUser/" + encodeURIComponent(email),
      { method: "DELETE" },
      token,
    ),
  prototype: (route: string) =>
    request<Envelope>("/prediction/" + route, { method: "POST", body: "{}" }),
};

export async function checkImageApi() {
  try {
    const response = await fetch("/image-api/test");
    if (!response.ok) return false;
    const body = await response.json();
    return body.status === "API is working!";
  } catch {
    return false;
  }
}

export async function uploadDemoImage(file: File) {
  const body = new FormData();
  body.append("file", file);
  let response: Response;
  try {
    response = await fetch("/image-api/predict/", { method: "POST", body });
  } catch {
    throw new Error("The optional image API is not running on port 8000.");
  }
  const result = (await response.json()) as {
    prediction?: number;
    error?: string;
  };
  if (!response.ok || result.error)
    throw new Error(result.error || "The image could not be processed.");
  return result;
}
