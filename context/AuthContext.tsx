import { useRouter } from "expo-router";
import React, { createContext, ReactNode, useContext, useState } from "react";
import { login as apiLogin } from "../services/api";
import { UserProfile } from "../types/models";

export interface PostedProduce {
  id: string;
  cropName: string;
  volumeKg: string;
  harvestDate: string;
  quality: string;
  price?: string;
  imageUri?: string;
  postedAt: string;
}

export interface PostedRequirement {
  id: string;
  commodity: string;
  buyerVolume: string;
  preferredDate: string;
  radiusKm: string;
  location: string;
  imageUri?: string;
  postedAt: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  postedProduce: PostedProduce[];
  postedRequirements: PostedRequirement[];
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  addPostedProduce: (produce: PostedProduce) => void;
  addPostedRequirement: (requirement: PostedRequirement) => void;
  removePostedProduce: (id: string) => void;
  removePostedRequirement: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [postedProduce, setPostedProduce] = useState<PostedProduce[]>([]);
  const [postedRequirements, setPostedRequirements] = useState<
    PostedRequirement[]
  >([]);
  const router = useRouter();

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      const { profile } = await apiLogin(email, password);
      setUser(profile);
      router.push("/home" as never);
    } catch (e: any) {
      setError(e.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      if (!name || !email || !password) {
        throw new Error("Please complete all fields.");
      }

      const newUser: UserProfile = {
        id: `user-${Date.now()}`,
        name,
        email,
        location: "Tagum City",
      };

      setUser(newUser);
      router.push("/home" as never);
    } catch (e: any) {
      setError(e.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setPostedProduce([]);
    setPostedRequirements([]);
    setError(null);
    router.push("/(auth)" as never);
  };

  const addPostedProduce = (produce: PostedProduce) => {
    setPostedProduce([...postedProduce, produce]);
  };

  const addPostedRequirement = (requirement: PostedRequirement) => {
    setPostedRequirements([...postedRequirements, requirement]);
  };

  const removePostedProduce = (id: string) => {
    setPostedProduce(postedProduce.filter((item) => item.id !== id));
  };

  const removePostedRequirement = (id: string) => {
    setPostedRequirements(postedRequirements.filter((item) => item.id !== id));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        postedProduce,
        postedRequirements,
        addPostedProduce,
        addPostedRequirement,
        removePostedProduce,
        removePostedRequirement,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
