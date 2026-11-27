
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { api } from "../api";

type User = {
  id: number;
  name: string;
  email: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  setUser: (user: User) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthCtx = createContext<AuthContextType>(null as unknown as AuthContextType);

export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(
    () => Boolean(localStorage.getItem("jobby_token"))
  );

  useEffect(() => {
    const token = localStorage.getItem("jobby_token");

    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;

    api("/auth/me")
      .then((d) => {
        if (active) setUser(d.user);
      })
      .catch(() => {
        localStorage.removeItem("jobby_token");
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const done = (d: { token: string; user: User }) => {
    localStorage.setItem("jobby_token", d.token);
    setUser(d.user);
  };

  const login = async (email: string, password: string) => {
    const d = await api("/auth/login", {
      method: "POST",
      body: { email, password },
    });

    done(d);
  };

  const register = async (
    name: string,
    email: string,
    password: string
  ) => {
    const d = await api("/auth/register", {
      method: "POST",
      body: { name, email, password },
    });

    done(d);
  };

  const logout = () => {
    localStorage.removeItem("jobby_token");
    setUser(null);
  };

  return (
    <AuthCtx.Provider
      value={{
        user,
        loading,
        setUser,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthCtx.Provider>
  );
}
