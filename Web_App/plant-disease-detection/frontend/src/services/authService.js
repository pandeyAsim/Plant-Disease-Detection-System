import api from "./api";

/** Register a new user. Returns { access_token, token_type, user }. */
export const registerUser = async ({ full_name, email, password }) => {
  const { data } = await api.post("/register", { full_name, email, password });
  return data;
};

/** Log in an existing user. Returns { access_token, token_type, user }. */
export const loginUser = async ({ email, password }) => {
  const { data } = await api.post("/login", { email, password });
  return data;
};

/** Fetch the current user's profile (requires auth token). */
export const fetchProfile = async () => {
  const { data } = await api.get("/profile");
  return data;
};
