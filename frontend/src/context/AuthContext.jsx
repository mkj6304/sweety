//common auth context file
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiRequest } from "../services/api";

const AuthContext = createContext(null);

function extractUser(response) {
  return (
    response?.user ||
    response?.data?.user ||
    (response?.data?.id || response?.data?.email ? response.data : null) ||
    null
  );
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const response = await apiRequest("/auth/me");
      const currentUser = extractUser(response);

      if (!currentUser) {
        setUser(null);
        return null;
      }

      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  const logout = async () => {
  try {
    await apiRequest("/auth/logout", {
      method: "POST",
    });
  } finally {
    setUser(null);
  }
};

  useEffect(() => {
    let active = true;

    async function initializeAuth() {
      try {
        const response = await apiRequest("/auth/me");
        const currentUser = extractUser(response);
        if (active) setUser(currentUser);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    initializeAuth();

    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    await apiRequest("api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    const currentUser = await refreshUser();

    if (!currentUser) {
      throw new Error("Login succeeded, but your user session could not be verified.");
    }

    return currentUser;
  };

  const register = async (name, email, password) => {
    return apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
  };

  return (
    <AuthContext.Provider
  value={{ user, loading, login, register, refreshUser, logout }}
>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

const logout = async () => {
  try {
    await apiRequest("/auth/logout", {
      method: "POST",
    });
  } finally {
    setUser(null);
  }
};
