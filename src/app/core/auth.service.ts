import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface User {
  id: string;
  username: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user$ = new BehaviorSubject<User | null>(null);
  user$ = this._user$.asObservable();

  get currentUser() {
    return this._user$.value;
  }

  get isLoggedIn() {
    return !!this._user$.value;
  }

  // Stubbed auth service: in a real app implement proper auth flows
  async login(username: string) {
    console.log('login', username);
    const user: User = { id: 'user-demo', username };
    this._user$.next(user);
    return { ok: true, userId: user.id };
  }

  async register(payload: {
    username: string;
    email?: string;
    password: string;
  }) {
    console.log('register', payload.username);
    const user: User = { id: 'user-new', username: payload.username };
    this._user$.next(user);
    return { ok: true, userId: user.id };
  }

  async logout() {
    console.log('logout');
    this._user$.next(null);
    return { ok: true };
  }
}
