import { DestroyRef, inject, Injectable } from '@angular/core';
import { State } from './models';

const KEY = 'state';

function parse(item: string | null): unknown {
  return JSON.parse(item ?? 'null');
}

/** localStorage may be unavailable or hold garbage; the app must work either way. */
@Injectable({ providedIn: 'root' })
export class StateStorage {
  private readonly destroyRef = inject(DestroyRef);

  load(): unknown {
    try {
      return parse(localStorage.getItem(KEY));
    } catch (error) {
      console.warn('Ignoring unreadable saved state', error);
      return null;
    }
  }

  /** Reports saves made by other tabs; the browser does not report a tab's own. */
  onExternalSave(listener: (saved: unknown) => void): void {
    const handle = (event: StorageEvent) => {
      if (event.key !== KEY) {
        return;
      }
      try {
        listener(parse(event.newValue));
      } catch (error) {
        console.warn('Ignoring unreadable state from another tab', error);
      }
    };
    window.addEventListener('storage', handle);
    this.destroyRef.onDestroy(() => window.removeEventListener('storage', handle));
  }

  save(state: State): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('Could not save state', error);
    }
  }
}
