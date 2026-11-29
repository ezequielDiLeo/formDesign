import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { Calculation } from '../../model/calculation.model';
import { FeedbackService } from '../../services/feedback.service';
import { FormsService } from '../../services/forms.service';

@Component({
  selector: 'app-calculations-grid',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatTableModule,
    MatTooltipModule,
    RouterLink
  ],
  templateUrl: './calculations-grid.component.html',
  styleUrl: './calculations-grid.component.scss'
})
export class CalculationsGridComponent implements OnInit {
  private readonly service = inject(FormsService);
  private readonly feedback = inject(FeedbackService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly filterText = signal('');
  protected readonly calculations = signal<Calculation[]>([]);
  protected readonly total = signal(0);
  protected readonly page = signal(1);
  protected readonly size = signal(10);
  protected readonly displayedColumns = ['name', 'description', 'inputs', 'formula', 'actions'];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.service.getCalculations({
      filter: this.filterText().trim() || undefined,
      page: this.page(),
      size: this.size(),
      orderField: 'name'
    }).subscribe({
      next: result => {
        this.calculations.set(result.data);
        this.total.set(result.total);
        this.loading.set(false);
      },
      error: error => {
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudieron cargar los cálculos.'),
          type: 'danger'
        });
        this.loading.set(false);
      }
    });
  }

  search(): void {
    this.page.set(1);
    this.load();
  }

  changePage(event: PageEvent): void {
    this.page.set(event.pageIndex + 1);
    this.size.set(event.pageSize);
    this.load();
  }

  inputSummary(calculation: Calculation): string {
    return calculation.parameters.map(parameter => parameter.label).join(', ');
  }

  edit(calculation: Calculation): void {
    this.router.navigate(['/calculos', calculation.oid, 'editar']);
  }

  remove(calculation: Calculation): void {
    this.feedback.confirm(`¿Eliminar el cálculo "${calculation.name}"?`, () => {
      this.service.deleteCalculation(calculation.oid).subscribe({
        next: () => {
          this.feedback.notifyMessage({ message: 'Cálculo eliminado.', type: 'success' });
          this.load();
        },
        error: error => this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudo eliminar el cálculo.'),
          type: 'danger'
        })
      });
    });
  }
}
