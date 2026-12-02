import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { AuthService } from '../../services/auth.service';
import { FeedbackService } from '../../services/feedback.service';

@Component({
  selector: 'app-side-bar',
  imports: [CommonModule, RouterLink, RouterLinkActive, MatIcon, MatTooltip, ThemeToggleComponent], 
  templateUrl: './side-bar.component.html',
  styleUrl: './side-bar.component.scss'
})
export class SideBarComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly feedback = inject(FeedbackService);
  private readonly router = inject(Router);

  readonly isAdmin = this.auth.isAdmin;
  collapsed = signal(false);
  loggingOut = signal(false);

  ngOnInit(): void {
    const savedState = localStorage.getItem('formflow_sidebar_collapsed');
    if (savedState === 'false') {
      this.collapsed.set(false);
    }
  }

  toggleSidebar(): void {
    this.collapsed.update(val => {
      const newState = !val;
      localStorage.setItem('formflow_sidebar_collapsed', String(newState));
      return newState;
    });
  }

  logout(): void {
    if (this.loggingOut()) {
      return;
    }
    this.loggingOut.set(true);
    this.auth.logout().subscribe({
      next: () => this.router.navigateByUrl('/login'),
      error: error => {
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudo cerrar la sesión.'),
          type: 'danger'
        });
        this.loggingOut.set(false);
      }
    });
  }

}
