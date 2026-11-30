import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { AuthService } from '../../services/auth.service';
import { FeedbackService } from '../../services/feedback.service';
import { AppSettings, SettingsService } from '../../services/settings.service';

type SettingsTab = 'profile' | 'editor' | 'security';

const passwordPolicy = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{9,128}$/;

const matchingPasswords: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  control.get('newPassword')?.value === control.get('confirmPassword')?.value
    ? null
    : { passwordMismatch: true };

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSlideToggleModule
  ],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss'
})
export class SettingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly settingsService = inject(SettingsService);
  private readonly feedback = inject(FeedbackService);

  readonly activeTab = signal<SettingsTab>('profile');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly changingPassword = signal(false);
  readonly sessionDialogOpen = signal(false);
  readonly showCurrentPassword = signal(false);
  readonly showNewPassword = signal(false);
  readonly showConfirmPassword = signal(false);
  readonly storageError = this.settingsService.loadError;
  readonly initials = signal('FF');
  readonly avatarInitials = computed(() => this.initials());

  readonly form = this.fb.nonNullable.group({
    profile: this.fb.nonNullable.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
      workspaceName: ['', [Validators.required, Validators.maxLength(100)]]
    }),
    preferences: this.fb.nonNullable.group({
      autoSave: true,
      snapToGrid: true,
      responseNotifications: true
    })
  });

  readonly passwordForm = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.pattern(passwordPolicy)]],
    confirmPassword: ['', Validators.required]
  }, { validators: matchingPasswords });

  ngOnInit(): void {
    this.form.controls.profile.controls.name.valueChanges.subscribe(name => {
      this.initials.set(this.toInitials(name));
    });

    const user = this.auth.currentUser();
    if (user) {
      this.initializeForm(this.settingsService.forUser(user));
      return;
    }

    this.auth.getCurrentUser().subscribe({
      next: ({ user: currentUser }) => {
        this.initializeForm(this.settingsService.forUser(currentUser));
      },
      error: error => {
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudo cargar tu perfil.'),
          type: 'danger'
        });
        this.loading.set(false);
      }
    });
  }

  selectTab(tab: SettingsTab): void {
    this.activeTab.set(tab);
  }

  togglePasswordVisibility(field: 'current' | 'new' | 'confirm'): void {
    if (field === 'current') {
      this.showCurrentPassword.update(visible => !visible);
    } else if (field === 'new') {
      this.showNewPassword.update(visible => !visible);
    } else {
      this.showConfirmPassword.update(visible => !visible);
    }
  }

  save(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    const user = this.auth.currentUser();
    if (!user) {
      this.feedback.notifyMessage({ message: 'Tu sesión ya no está disponible. Inicia sesión nuevamente.', type: 'danger' });
      return;
    }

    this.saving.set(true);
    const value = this.form.getRawValue() as AppSettings;
    this.auth.updateProfile(value.profile.name, value.profile.email).subscribe({
      next: ({ user: updatedUser }) => {
        const saved: AppSettings = {
          ...value,
          profile: {
            ...value.profile,
            name: updatedUser.name,
            email: updatedUser.email
          }
        };
        try {
          this.settingsService.save(updatedUser, saved);
          this.initializeForm(saved);
          this.feedback.notifyMessage({ message: 'La configuración se guardó correctamente.', type: 'success' });
        } catch (error) {
          this.feedback.notifyMessage({
            message: this.feedback.errorMessage(error, 'El perfil se actualizó, pero no se pudo guardar la configuración local.'),
            type: 'danger'
          });
        }
        this.saving.set(false);
      },
      error: error => {
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudieron guardar los cambios.'),
          type: 'danger'
        });
        this.saving.set(false);
      }
    });
  }

  discard(): void {
    const user = this.auth.currentUser();
    if (!user) {
      return;
    }
    this.initializeForm(this.settingsService.forUser(user));
  }

  changePassword(): void {
    if (this.passwordForm.invalid || this.changingPassword()) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    const { currentPassword, newPassword } = this.passwordForm.getRawValue();
    this.changingPassword.set(true);
    this.auth.changePassword(currentPassword, newPassword).subscribe({
      next: () => {
        this.passwordForm.reset();
        this.changingPassword.set(false);
        this.feedback.notifyMessage({ message: 'La contraseña se cambió correctamente.', type: 'success' });
      },
      error: error => {
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudo cambiar la contraseña.'),
          type: 'danger'
        });
        this.changingPassword.set(false);
      }
    });
  }

  confirmRevokeSessions(): void {
    this.auth.revokeOtherSessions().subscribe({
      next: ({ revokedCount }) => {
        this.sessionDialogOpen.set(false);
        this.feedback.notifyMessage({
          message: revokedCount === 0
            ? 'No había otras sesiones activas.'
            : `Se cerraron ${revokedCount} ${revokedCount === 1 ? 'sesión' : 'sesiones'}.`,
          type: 'success'
        });
      },
      error: error => {
        this.sessionDialogOpen.set(false);
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudieron cerrar las otras sesiones.'),
          type: 'danger'
        });
      }
    });
  }

  private initializeForm(settings: AppSettings): void {
    this.form.reset(settings);
    this.form.markAsPristine();
    this.initials.set(this.toInitials(settings.profile.name));
    this.loading.set(false);
  }

  private toInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
      return 'FF';
    }
    return parts.slice(0, 2).map(part => part[0].toLocaleUpperCase()).join('');
  }
}
