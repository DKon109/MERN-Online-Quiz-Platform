import { createContext, useContext, useReducer, useEffect, useCallback } from "react";
import { apiFetch } from "../api/api.js";

const AuthContext = createContext(null);

const initialState = {
  user: null,
  token: localStorage.getItem("token"),
  status: "idle",
  error: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case "AUTH_START":
      return { ...state, status: "loading", error: null };
    case "AUTH_SUCCESS":
      return {
        ...state,
        status: "authenticated",
        user: action.payload.user,
        token: action.payload.token,
        error: null,
      };
    case "AUTH_FAIL":
      return { ...state, status: "error", error: action.payload };
    case "AUTH_LOGOUT":
      return { ...initialState, token: null };
    case "AUTH_HYDRATE":
      return { ...state, user: action.payload, status: "authenticated" };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    if (!state.token) return;
    apiFetch("/auth/me")
      .then((res) => dispatch({ type: "AUTH_HYDRATE", payload: res.data.user }))
      .catch(() => {
        localStorage.removeItem("token");
        dispatch({ type: "AUTH_LOGOUT" });
      });
  }, []); // run once on mount

  const login = useCallback(async (credentials) => {
    dispatch({ type: "AUTH_START" });
    try {
      const res = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      });
      const { token, user } = res.data;
      localStorage.setItem("token", token);
      dispatch({ type: "AUTH_SUCCESS", payload: { token, user } });
      return user;
    } catch (err) {
      dispatch({ type: "AUTH_FAIL", payload: err.message });
      throw err;
    }
  }, []);

  const register = useCallback(async (payload) => {
    dispatch({ type: "AUTH_START" });
    try {
      const res = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const { token, user } = res.data;
      localStorage.setItem("token", token);
      dispatch({ type: "AUTH_SUCCESS", payload: { token, user } });
      return user;
    } catch (err) {
      dispatch({ type: "AUTH_FAIL", payload: err.message });
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    dispatch({ type: "AUTH_LOGOUT" });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
