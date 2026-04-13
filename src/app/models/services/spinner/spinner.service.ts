import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SpinnerService {
  private isLoading = new BehaviorSubject<boolean>(false);
  private message = new BehaviorSubject<string>('Cargando...');

  isLoading$ = this.isLoading.asObservable();
  message$ = this.message.asObservable();

  show(message?: string): void {
    if (message) {
      this.message.next(message);
    }
    this.isLoading.next(true);
  }

  hide(): void {
    this.isLoading.next(false);
  }

  setMessage(message: string): void {
    this.message.next(message);
  }
}
