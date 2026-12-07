const key = 'portfolio:entered';

type GateStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** Whether the visitor already passed the entry gate in this browser session. */
export function hasEntered(storage: GateStorage | undefined): boolean {
  try {
    return storage?.getItem(key) === 'true';
  } catch {
    // Storage can be blocked by privacy settings; show the gate again.
    return false;
  }
}

/** Remembers for this session that the visitor passed the entry gate. */
export function rememberEntered(storage: GateStorage | undefined): void {
  try {
    storage?.setItem(key, 'true');
  } catch {
    // Without storage the gate simply appears on the next visit.
  }
}

/** The session storage, when the browser allows access to it. */
export function sessionStore(): GateStorage | undefined {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}
