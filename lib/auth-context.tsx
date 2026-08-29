"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Application, JobAlert, SeekerProfile, SessionUser, UserRole } from "./types";
import {
  addAlertRequest,
  applyRequest,
  bootstrapRequest,
  loginRequest,
  removeAlertRequest,
  signupRequest,
  toggleAlertRequest,
  toggleSaveRequest,
  updateProfileRequest,
} from "./api";

const TOKEN_KEY = "careerpak_token";

type AuthContextValue = {
  user: SessionUser | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string; role?: UserRole }>;
  signup: (input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (profile: SeekerProfile) => void;
  savedJobIds: string[];
  toggleSave: (jobId: string) => void;
  applications: Application[];
  applyToJob: (jobId: string) => Promise<{ ok: boolean; error?: string }>;
  alerts: JobAlert[];
  addAlert: (alert: Omit<JobAlert, "id" | "userId">) => void;
  toggleAlert: (id: string) => void;
  removeAlert: (id: string) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [alerts, setAlerts] = useState<JobAlert[]>([]);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setReady(true);
      return;
    }
    bootstrapRequest()
      .then((data) => {
        setUser(data.user);
        setSavedJobIds(data.savedJobIds);
        setApplications(data.applications);
        setAlerts(data.alerts);
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => setReady(true));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const data = await loginRequest(email, password);
      localStorage.setItem(TOKEN_KEY, data.token);
      setUser(data.user);
      const boot = await bootstrapRequest();
      setSavedJobIds(boot.savedJobIds);
      setApplications(boot.applications);
      setAlerts(boot.alerts);
      return { ok: true, role: data.user.role };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Login failed." };
    }
  }, []);

  const signup = useCallback(
    async (input: { name: string; email: string; password: string; role: UserRole }) => {
      try {
        const data = await signupRequest(input);
        localStorage.setItem(TOKEN_KEY, data.token);
        setUser(data.user);
        setSavedJobIds([]);
        setApplications([]);
        setAlerts([]);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : "Could not create account." };
      }
    },
    [],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setSavedJobIds([]);
    setApplications([]);
    setAlerts([]);
  }, []);

  const updateProfile = useCallback((profile: SeekerProfile) => {
    setUser((prev) => (prev ? { ...prev, profile } : prev));
    updateProfileRequest(profile).then((data) => setUser(data.user)).catch(() => undefined);
  }, []);

  const toggleSave = useCallback((jobId: string) => {
    setSavedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId],
    );
    toggleSaveRequest(jobId)
      .then((data) => setSavedJobIds(data.savedJobIds))
      .catch(() => undefined);
  }, []);

  const applyToJob = useCallback(async (jobId: string) => {
    if (!user) return { ok: false, error: "Please log in to apply." };
    if (user.role !== "seeker") return { ok: false, error: "Only job seekers can apply." };
    if (applications.some((a) => a.jobId === jobId)) {
      return { ok: false, error: "You already applied to this job." };
    }
    try {
      const data = await applyRequest(jobId);
      setApplications((prev) => [data.application, ...prev]);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Could not apply." };
    }
  }, [applications, user]);

  const addAlert = useCallback((alert: Omit<JobAlert, "id" | "userId">) => {
    addAlertRequest(alert)
      .then((data) => setAlerts((prev) => [data.alert, ...prev]))
      .catch(() => undefined);
  }, []);

  const toggleAlert = useCallback((id: string) => {
    const current = alerts.find((a) => a.id === id);
    if (!current) return;
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
    toggleAlertRequest(id, !current.enabled).catch(() => undefined);
  }, [alerts]);

  const removeAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    removeAlertRequest(id).catch(() => undefined);
  }, []);

  const value = useMemo(
    () => ({
      user,
      ready,
      login,
      signup,
      logout,
      updateProfile,
      savedJobIds,
      toggleSave,
      applications,
      applyToJob,
      alerts,
      addAlert,
      toggleAlert,
      removeAlert,
    }),
    [
      user,
      ready,
      login,
      signup,
      logout,
      updateProfile,
      savedJobIds,
      toggleSave,
      applications,
      applyToJob,
      alerts,
      addAlert,
      toggleAlert,
      removeAlert,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
