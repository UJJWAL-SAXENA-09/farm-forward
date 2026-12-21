export type User = {
  _id?: string;
  userName: string;
  email: string;
  phone: string;
  address?: string[];
  usertype?: string;
};

export type CropPrediction = {
  crop: string;
  alternatives: string[];
  outsideTrainingRange: string[];
  model: string;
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
    throw new Error("Cannot reach the server. Please try again in a moment.");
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
  cropRecommendation: (values: Record<string, number>) =>
    request<{ prediction: CropPrediction }>("/prediction/cropRecommendation", {
      method: "POST",
      body: JSON.stringify(values),
    }),
};
