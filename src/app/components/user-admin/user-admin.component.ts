import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AdminUser, AuthService, LoginEvent, UserRole } from '../../services/auth.service';
import { FeedbackService } from '../../services/feedback.service';

@Component({
  selector: 'app-user-admin',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatTooltipModule
  ],
  templateUrl: './user-admin.component.html',
  styleUrl: './user-admin.component.scss'
})
export class UserAdminComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly feedback = inject(FeedbackService);

  readonly currentUser = this.auth.currentUser;
  readonly users = signal<AdminUser[]>([]);
  readonly loading = signal(true);
  readonly filter = signal('');
  readonly updatingId = signal<string | null>(null);
  readonly userToDelete = signal<AdminUser | null>(null);
  readonly userForDetails = signal<AdminUser | null>(null);
  readonly accessHistory = signal<LoginEvent[]>([]);
  readonly accessHistoryLoading = signal(false);
  readonly accessHistoryError = signal<string | null>(null);
  readonly deleting = signal(false);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.auth.getUsers(this.filter()).subscribe({
      next: ({ data }) => {
        this.users.set(data);
        this.loading.set(false);
      },
      error: error => {
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudo cargar la lista de usuarios.'),
          type: 'danger'
        });
        this.loading.set(false);
      }
    });
  }

  onFilterChange(value: string): void {
    this.filter.set(value);
    this.loadUsers();
  }

  clearFilter(): void {
    this.filter.set('');
    this.loadUsers();
  }

  initials(name: string): string {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() ?? '')
      .join('') || 'U';
  }

  isSelf(user: AdminUser): boolean {
    return user.id === this.currentUser()?.id;
  }

  showUserDetails(user: AdminUser): void {
    this.userForDetails.set(user);
    this.accessHistory.set([]);
    this.accessHistoryError.set(null);
    this.accessHistoryLoading.set(true);

    this.auth.getUserAccessHistory(user.id).subscribe({
      next: ({ data }) => {
        if (this.userForDetails()?.id !== user.id) {
          return;
        }
        this.accessHistory.set(data);
        this.accessHistoryLoading.set(false);
      },
      error: error => {
        if (this.userForDetails()?.id !== user.id) {
          return;
        }
        this.accessHistoryError.set(
          this.feedback.errorMessage(error, 'No se pudo cargar el historial de accesos.')
        );
        this.accessHistoryLoading.set(false);
      }
    });
  }

  closeUserDetails(): void {
    this.userForDetails.set(null);
    this.accessHistory.set([]);
    this.accessHistoryError.set(null);
    this.accessHistoryLoading.set(false);
  }

  toggleRole(user: AdminUser): void {
    if (this.isSelf(user) || this.updatingId()) {
      return;
    }
    const nextRole: UserRole = user.role === 'ADMIN' ? 'USER' : 'ADMIN';
    this.updatingId.set(user.id);

    this.auth.updateUser(user.id, { role: nextRole }).subscribe({
      next: ({ user: updated }) => {
        this.users.update(list => list.map(item => (item.id === updated.id ? updated : item)));
        this.updatingId.set(null);
        this.feedback.notifyMessage({
          message: `Rol de ${updated.name} actualizado a ${updated.role}.`,
          type: 'success'
        });
      },
      error: error => {
        this.updatingId.set(null);
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudo cambiar el rol.'),
          type: 'danger'
        });
      }
    });
  }

  toggleActive(user: AdminUser): void {
    if (this.isSelf(user) || this.updatingId()) {
      return;
    }
    const nextActive = !user.active;
    this.updatingId.set(user.id);

    this.auth.updateUser(user.id, { active: nextActive }).subscribe({
      next: ({ user: updated }) => {
        this.users.update(list => list.map(item => (item.id === updated.id ? updated : item)));
        this.updatingId.set(null);
        this.feedback.notifyMessage({
          message: nextActive
            ? `Cuenta de ${updated.name} reactivada.`
            : `Cuenta de ${updated.name} suspendida.`,
          type: 'success'
        });
      },
      error: error => {
        this.updatingId.set(null);
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudo actualizar el estado.'),
          type: 'danger'
        });
      }
    });
  }

  confirmDelete(): void {
    const target = this.userToDelete();
    if (!target || this.deleting()) {
      return;
    }
    this.deleting.set(true);

    this.auth.deleteUser(target.id).subscribe({
      next: () => {
        this.users.update(list => list.filter(item => item.id !== target.id));
        this.deleting.set(false);
        this.userToDelete.set(null);
        this.feedback.notifyMessage({
          message: `Usuario ${target.name} eliminado.`,
          type: 'success'
        });
      },
      error: error => {
        this.deleting.set(false);
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudo eliminar el usuario.'),
          type: 'danger'
        });
      }
    });
  }
}