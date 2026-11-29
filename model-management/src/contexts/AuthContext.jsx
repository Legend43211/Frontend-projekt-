import { createContext, useContext, useState, useMemo } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

const EMAIL_CLAIM =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress";
const ROLE_CLAIM =
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

function parseToken(token) {
  if (!token) return null;
  try {
    const decoded = jwtDecode(token);
    if (decoded.exp && Number(decoded.exp) * 1000 < Date.now()) {
      localStorage.removeItem("token");
      return null;
    }

    const role =
      decoded[ROLE_CLAIM] ||
      decoded.role ||
      (decoded.IsManager === "True" || decoded.IsManager === true
        ? "Manager"
        : "Model");

    const rawModelId = decoded.ModelId ?? decoded.modelId ?? null;
    const parsedModelId =
      rawModelId !== null && Number(rawModelId) > 0 ? Number(rawModelId) : null;

    return {
      email: decoded[EMAIL_CLAIM] || decoded.email || decoded.sub || "",
      role,
      modelId: parsedModelId,
      isManager:
        role === "Manager" ||
        decoded.IsManager === "True" ||
        decoded.IsManager === true,
    };
  } catch {
    localStorage.removeItem("token");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));

  const user = useMemo(() => parseToken(token), [token]);

  const login = (jwt) => {
    localStorage.setItem("token", jwt);
    setToken(jwt);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{ token, user, login, logout, isLoggedIn: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
