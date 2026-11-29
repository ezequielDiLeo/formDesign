import { Injectable, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

export type FeedbackType = 'success' | 'danger' | 'info';

export interface FeedbackMessage {
  message: string;
  type: FeedbackType;
}

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private readonly snackBar = inject(MatSnackBar);

  notifyMessage(feedback: FeedbackMessage): void {
    this.snackBar.open(feedback.message, 'Cerrar', {
      duration: feedback.type === 'danger' ? 6000 : 3500,
      panelClass: [`feedback-${feedback.type}`],
      horizontalPosition: 'end',
      verticalPosition: 'bottom'
    });
  }

  confirm(message: string, onConfirm: () => void): void {
    if (window.confirm(message)) {
      onConfirm();
    }
  }

  errorMessage(error: unknown, fallback: string): string {
    if (error instanceof Error && error.message) {
      return error.message;
    }
    if (typeof error === 'object' && error !== null && 'error' in error) {
      const response = error.error;
      if (typeof response === 'object' && response !== null && 'message' in response && typeof response.message === 'string') {
        return response.message;
      }
    }
    return fallback;
  }
}
