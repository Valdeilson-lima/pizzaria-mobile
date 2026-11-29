import { createContext, useContext, useEffect, useState } from "react";
import api from "@/services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import { DetailUserResponse, LoginResponse, User } from "@/types";

interface AuthProviderProps {
  children: React.ReactNode;
}

interface AuthContextData {
  user: User | null;
  signed: boolean;
  loading: boolean;
  loadingAuth: boolean;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}

const TOKEN_STORAGE_KEY = "@token:pizzaria";

const AuthContext = createContext({} as AuthContextData);

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    async function loadStorageData() {
      try {
        const storedToken = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);

        if (!storedToken) {
          return;
        }

        const response = await api.get<DetailUserResponse>("/me");
        setUser(response.data);
      } catch {
        await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
        setUser(null);
      } finally {
        setLoadingAuth(false);
      }
    }

    loadStorageData();
  }, []);

  async function signIn(email: string, password: string) {
    try {
      setLoading(true);
      const response = await api.post<LoginResponse>("/session", {
        email,
        password,
      });

      const { user: authUser, message } = response.data;
      const { token, ...userData } = authUser;

      await AsyncStorage.setItem(TOKEN_STORAGE_KEY, token);

      setUser(userData);
    } catch (error) {
      console.error("Erro ao fazer login:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }

  async function signOut() {
    await AsyncStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        signed: !!user,
        loading,
        loadingAuth,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error(
      "Contexto de autenticação não encontrado. Certifique-se de envolver seu componente com AuthProvider."
    );
  }
  return context;
}
