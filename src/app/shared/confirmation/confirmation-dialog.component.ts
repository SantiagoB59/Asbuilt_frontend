import {
  Component,
  HostListener,
  OnDestroy,
  OnInit
} from '@angular/core';
import { Subscription } from 'rxjs';

import {
  ConfirmationData,
  ConfirmationService,
  ConfirmationType
} from './confirmation.service';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirmation-dialog.component.html',
  styleUrls: ['./confirmation-dialog.component.scss']
})
export class ConfirmationDialogComponent implements OnInit, OnDestroy {

  data: ConfirmationData | null = null;

  private subscription?: Subscription;

  constructor(
    private confirmationService: ConfirmationService
  ) { }

  ngOnInit(): void {
    this.subscription = this.confirmationService.data$.subscribe(
      (data) => {
        this.data = data;
      }
    );
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.data) {
      this.cancelar();
    }
  }

  get iconClass(): string {
    switch (this.tipo) {
      case 'create':
        return 'fas fa-plus-circle';
      case 'update':
        return 'fas fa-pen-to-square';
      case 'delete':
        return 'fas fa-trash-alt';
      default:
        return 'fas fa-exclamation-triangle';
    }
  }

  get tipo(): ConfirmationType {
    return this.data?.type || 'warning';
  }

  confirmar(): void {
    this.confirmationService.respond(true);
  }

  cancelar(): void {
    this.confirmationService.respond(false);
  }

  cerrarDesdeFondo(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.cancelar();
    }
  }
}
