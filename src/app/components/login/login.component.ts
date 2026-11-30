import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../../services/auth.service';
import { FeedbackService } from '../../services/feedback.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatTooltipModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly feedback = inject(FeedbackService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly demoCredentials = {
    email: 'demo@formflow.app',
    password: 'FormFlow2026!'
  };

  readonly copiedField = signal<'email' | 'password' | null>(null);
  readonly loading = signal(false);
  readonly message = signal('');
  readonly showPassword = signal(false);
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  constructor() {
    if (this.route.snapshot.queryParamMap.get('error') === 'api') {
      this.message.set('No se pudo validar la sesión. Verifica que el backend esté ejecutándose.');
    } else if (this.route.snapshot.queryParamMap.get('error') === 'expired') {
      this.message.set('Tu sesión expiró o fue cerrada. Inicia sesión nuevamente.');
    }
  }

  fillDemo(): void {
    this.form.setValue({
      email: this.demoCredentials.email,
      password: this.demoCredentials.password
    });
    this.form.markAsDirty();
  }

  togglePasswordVisibility(): void {
    this.showPassword.update(visible => !visible);
  }

  copyCredential(field: 'email' | 'password'): void {
    const value = this.demoCredentials[field];
    navigator.clipboard?.writeText(value);
    this.copiedField.set(field);
    setTimeout(() => {
      if (this.copiedField() === field) {
        this.copiedField.set(null);
      }
    }, 1800);
  }

  submit(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: error => {
        this.message.set(this.feedback.errorMessage(error, 'No se pudo iniciar sesión.'));
        this.loading.set(false);
      }
    });
  }
}