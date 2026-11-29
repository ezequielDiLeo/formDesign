import { HttpErrorResponse } from '@angular/common/http';
import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, catchError, interval, map, of, startWith, switchMap } from 'rxjs';
import { AuthService } from './auth.service';
import { FeedbackService } from './feedback.service';
import { FormsService } from './forms.service';
import { SettingsService } from './settings.service';

@Injectable({ providedIn: 'root' })
export class ResponseNotificationsService {
  private readonly forms = inject(FormsService);
  private readonly settings = inject(SettingsService);
  private readonly feedback = inject(FeedbackService);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private started = false;
  private cursor = new Date().toISOString();
  private errorNotified = false;

  start(): void {
    if (this.started) {
      return;
    }
    this.started = true;

    interval(15000).pipe(
      startWith(0),
      switchMap(() => {
        const requestStartedAt = new Date().toISOString();
        if (!this.auth.currentUser()) {
          return EMPTY;
        }
        if (!this.settings.settings().preferences.responseNotifications) {
          this.cursor = requestStartedAt;
          return EMPTY;
        }
        return this.forms.getResponses(this.cursor).pipe(
          map(result => ({ result, requestStartedAt })),
          catchError(error => {
            if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
              if (!this.errorNotified) {
                this.feedback.notifyMessage({
                  message: this.feedback.errorMessage(error, 'No se pudieron consultar las nuevas respuestas.'),
                  type: 'danger'
                });
                this.errorNotified = true;
              }
            }
            return of(null);
          })
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(result => {
      if (!result) {
        return;
      }
      this.errorNotified = false;
      this.cursor = result.requestStartedAt;
      const responses = result.result.data;
      for (const response of responses) {
        this.cursor = response.submittedAt > this.cursor ? response.submittedAt : this.cursor;
      }
      if (responses.length === 1) {
        this.feedback.notifyMessage({
          message: `Nueva respuesta recibida en “${responses[0].formName}”.`,
          type: 'info'
        });
      } else if (responses.length > 1) {
        this.feedback.notifyMessage({
          message: `Recibiste ${responses.length} nuevas respuestas en tus formularios.`,
          type: 'info'
        });
      }
    });
  }
}
