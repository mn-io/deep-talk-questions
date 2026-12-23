import { Injectable } from '@angular/core';
import { State } from './models';

const KEY = 'state';

/** localStorage may be unavailable or hold garbage; the app must work either way. */
@Injectable({ providedIn: 'root' })
export class StateStorage {
  load(): unknown {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? 'null');
    } catch (error) {
      console.warn('Ignoring unreadable saved state', error);
      return null;
    }
  }

  save(state: State): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (error) {
      console.warn('Could not save state', error);
    }
  }
}
