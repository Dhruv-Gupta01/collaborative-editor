import { useCallback, useEffect, useState } from "react";

import type { User } from "@/types/editor";
import { USER_COLORS, USER_NAMES } from "@/utils/constants";

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function useProviderStatus(provider: { on: (e: string, fn: () => void) => void; off: (e: string, fn: () => void) => void } | null): "connecting" | "connected" | "disconnected" {
  const [status, setStatus] = useState<"connecting" | "connected" | "disconnected">("connecting");

  useEffect(() => {
    if (!provider) return;

    const onConnect = () => setStatus("connected");
    const onDisconnect = () => setStatus("disconnected");
    const onStatus = (event: { status?: string }) => setStatus((event?.status as "connecting" | "connected" | "disconnected") || "connecting");

    provider.on("connect", onConnect);
    provider.on("disconnect", onDisconnect);
    provider.on("status", onStatus);

    return () => {
      provider.off("connect", onConnect);
      provider.off("disconnect", onDisconnect);
      provider.off("status", onStatus);
    };
  }, [provider]);

  return status;
}

export function useCurrentUser(editor: unknown): {
  currentUser: User;
  setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
  setName: () => void;
} {
  const getInitialUser = useCallback((): User => {
    try {
      const saved = localStorage.getItem("currentUser");
      if (saved) return JSON.parse(saved) as User;
    } catch {
      /* ignore */
    }
    return {
      name: pick(USER_NAMES),
      color: pick(USER_COLORS),
    };
  }, []);

  const [currentUser, setCurrentUser] = useState<User>(getInitialUser);

  useEffect(() => {
    const ed = editor as { chain: () => { focus: () => { updateUser: (u: User) => { run: () => void } } } } | null;
    if (ed && currentUser) {
      try {
        localStorage.setItem("currentUser", JSON.stringify(currentUser));
      } catch {
        /* ignore */
      }
      ed.chain().focus().updateUser(currentUser).run();
    }
  }, [editor, currentUser]);

  const setName = useCallback(() => {
    const name = (window.prompt("Name", currentUser.name) || "").trim().slice(0, 32);
    if (name) setCurrentUser((u) => ({ ...u, name }));
  }, [currentUser]);

  return { currentUser, setCurrentUser, setName };
}

export function useOnlineUsers(editor: unknown, currentUser: User): User[] {
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);

  useEffect(() => {
    const ed = editor as { storage: { collaborationCaret?: { users?: Array<{ name?: string; color?: string }> } }; on: (e: string, fn: () => void) => void; off: (e: string, fn: () => void) => void } | null;
    if (!ed) return;

    const updateUsers = () => {
      const users = ed.storage.collaborationCaret?.users ?? [];
      setOnlineUsers(
        users
          .filter((u) => u.name && u.color && u.name !== currentUser.name)
          .map((u) => ({ name: u.name!, color: u.color! }))
      );
    };

    ed.on("transaction", updateUsers);
    return () => ed.off("transaction", updateUsers);
  }, [editor, currentUser.name]);

  return onlineUsers;
}
