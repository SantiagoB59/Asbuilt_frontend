import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ConfirmationType = 'create' | 'update' | 'delete' | 'warning';

export interface ConfirmationDetail {
  label: string;
  value: string;
}

export interface ConfirmationData {
  title: string;
  message: string;
  type: ConfirmationType;
  details?: ConfirmationDetail[];
  confirmText?: string;
  cancelText?: string;
}

interface PendingConfirmation {
  data: ConfirmationData;
  resolve: (value: boolean) => void;
}

@Injectable({
  providedIn: 'root'
})
export class ConfirmationService {

  private queue: PendingConfirmation[] = [];
  private current: PendingConfirmation | null = null;

  private dataSubject = new BehaviorSubject<ConfirmationData | null>(null);

  data$ = this.dataSubject.asObservable();

  confirm(data: ConfirmationData): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      const item: PendingConfirmation = { data, resolve };

      if (this.current) {
        this.queue.push(item);
      } else {
        this.show(item);
      }
    });
  }

  respond(value: boolean): void {
    const item = this.current;

    if (!item) {
      return;
    }

    this.current = null;
    this.dataSubject.next(null);
    item.resolve(value);

    const next = this.queue.shift();

    if (next) {
      setTimeout(() => this.show(next), 0);
    }
  }

  private show(item: PendingConfirmation): void {
    this.current = item;
    this.dataSubject.next(item.data);
  }
}
