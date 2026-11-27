
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { Session } from "@supabase/supabase-js";
import { supabase } from "../supabase";

type User = {
  id: string;
  name: string;
  email: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  setUser: (user: User) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ needsEmailConfirmation: boolean }>;
  logout: () => void;
};

const AuthCtx = createContext<AuthContextType>(
  null as unknown as AuthContextType
);

export const useAuth = () => useContext(AuthCtx);

async function getUserProfile(
  authUser: NonNullable<Session["user"]>
): Promise<User> {
  const { data } = await supabase
    .from("users")
    .select("id, name, email")
    .eq("id", authUser.id)
    .maybeSingle();

  return {
    id: authUser.id,
    name:
      data?.name ||
      authUser.user_metadata?.name ||
      authUser.email?.split("@")[0] ||
      "User",
    email: data?.email || authUser.email || "",
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadUser = async (session: Session | null) => {
      if (!session?.user) {
        if (active) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const profile = await getUserProfile(session.user);

        if (active) {
          setUser(profile);
          setLoading(false);
        }
      } catch {
        if (active) {
          setUser({
            id: session.user.id,
            name:
              session.user.user_metadata?.name ||
              session.user.email?.split("@")[0] ||
              "User",
            email: session.user.email || "",
          });
          setLoading(false);
        }
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void loadUser(session);
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        return loadUser(data.session);
      })
      .catch(() => {
        if (active) {
          setUser(null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) throw error;

    if (data.user) {
      const profile = await getUserProfile(data.user);
      setUser(profile);
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string
  ) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          name: name.trim(),
        },
      },
    });

    if (error) throw error;

    if (data.session && data.user) {
      const profile = await getUserProfile(data.user);
      setUser(profile);
    }

    return {
      needsEmailConfirmation: !data.session,
    };
  };

  const logout = () => {
    void supabase.auth.signOut();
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
