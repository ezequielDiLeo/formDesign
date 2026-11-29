import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CalculationInput, CalculationPayload, CalculationPreviewPayload } from '../../model/calculation.model';
import { FeedbackService } from '../../services/feedback.service';
import { FormsService } from '../../services/forms.service';

type InputRowControls = {
  name: FormControl<string>;
  label: FormControl<string>;
};
type InputRowGroup = FormGroup<InputRowControls>;

@Component({
  selector: 'app-calculation-editor',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatTooltipModule,
    RouterLink
  ],
  templateUrl: './calculation-editor.component.html',
  styleUrl: './calculation-editor.component.scss'
})
export class CalculationEditorComponent implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(FormsService);
  private readonly feedback = inject(FeedbackService);

  readonly form = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    formula: ['', Validators.required],
    outputName: ['resultado', [Validators.required, Validators.pattern(/^[A-Za-z_][A-Za-z0-9_]*$/)]],
    parameters: this.fb.array<InputRowGroup>([])
  });

  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly testing = signal(false);
  protected readonly testValues = signal<number[]>([]);
  protected readonly result = signal<number | null>(null);
  protected readonly calculationId = signal<string | null>(null);

  constructor() {
    this.form.valueChanges.subscribe(() => this.result.set(null));
  }

  get parameters(): FormArray<InputRowGroup> {
    return this.form.controls.parameters;
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.calculationId.set(id);
      this.load(id);
    } else {
      this.addInput({ name: 'valor_a', label: 'Valor A' });
      this.addInput({ name: 'valor_b', label: 'Valor B' });
      this.form.controls.formula.setValue('valor_a + valor_b');
    }
  }

  addInput(input: CalculationInput = { name: '', label: '' }): void {
    this.parameters.push(this.fb.group({
      name: [input.name, [Validators.required, Validators.pattern(/^[A-Za-z_][A-Za-z0-9_]*$/)]],
      label: [input.label, Validators.required]
    }));
    this.testValues.update(values => [...values, 0]);
  }

  removeInput(index: number): void {
    if (this.parameters.length <= 1) {
      this.feedback.notifyMessage({ message: 'El cálculo necesita al menos una entrada.', type: 'danger' });
      return;
    }
    this.parameters.removeAt(index);
    this.testValues.update(values => values.filter((_value, valueIndex) => valueIndex !== index));
  }

  setTestValue(index: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    this.testValues.update(values => values.map((value, valueIndex) =>
      valueIndex === index ? input.valueAsNumber : value
    ));
    this.result.set(null);
  }

  save(): void {
    if (!this.validateForm()) {
      return;
    }
    this.saving.set(true);
    const payload = this.payload();
    const id = this.calculationId();
    const request = id
      ? this.service.updateCalculation(id, payload)
      : this.service.createCalculation(payload);

    request.subscribe({
      next: calculation => {
        this.calculationId.set(calculation.oid);
        this.saving.set(false);
        this.feedback.notifyMessage({ message: 'Cálculo guardado.', type: 'success' });
        if (!id) {
          this.router.navigate(['/calculos', calculation.oid, 'editar'], { replaceUrl: true });
        }
      },
      error: error => {
        this.saving.set(false);
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudo guardar el cálculo.'),
          type: 'danger'
        });
      }
    });
  }

  test(): void {
    if (!this.validateForm()) {
      return;
    }
    const values: Record<string, number> = {};
    for (let index = 0; index < this.parameters.length; index += 1) {
      const value = this.testValues()[index];
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        this.feedback.notifyMessage({ message: 'Ingresa un número válido para cada entrada.', type: 'danger' });
        return;
      }
      values[this.parameters.at(index).controls.name.value] = value;
    }
    const payload: CalculationPreviewPayload = { ...this.payload(), values };
    this.testing.set(true);
    this.service.previewCalculation(payload).subscribe({
      next: execution => {
        this.result.set(execution.result);
        this.testing.set(false);
      },
      error: error => {
        this.testing.set(false);
        this.result.set(null);
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudo ejecutar la fórmula.'),
          type: 'danger'
        });
      }
    });
  }

  private load(id: string): void {
    this.loading.set(true);
    this.service.getCalc(id).subscribe({
      next: calculation => {
        this.form.patchValue({
          name: calculation.name,
          description: calculation.description,
          formula: calculation.formula,
          outputName: calculation.outputName
        });
        this.parameters.clear();
        this.testValues.set([]);
        calculation.parameters.forEach(parameter => this.addInput(parameter));
        this.loading.set(false);
      },
      error: error => {
        this.loading.set(false);
        this.feedback.notifyMessage({
          message: this.feedback.errorMessage(error, 'No se pudo cargar el cálculo.'),
          type: 'danger'
        });
      }
    });
  }

  private validateForm(): boolean {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return false;
    }
    const names = this.parameters.controls.map(input => input.controls.name.value);
    if (new Set(names).size !== names.length) {
      this.feedback.notifyMessage({ message: 'Los nombres de las entradas deben ser únicos.', type: 'danger' });
      return false;
    }
    if (names.includes(this.form.controls.outputName.value)) {
      this.feedback.notifyMessage({ message: 'La salida no puede llamarse igual que una entrada.', type: 'danger' });
      return false;
    }
    return true;
  }

  private payload(): CalculationPayload {
    return {
      name: this.form.controls.name.value.trim(),
      description: this.form.controls.description.value.trim(),
      formula: this.form.controls.formula.value.trim(),
      outputName: this.form.controls.outputName.value.trim(),
      parameters: this.parameters.controls.map(input => ({
        name: input.controls.name.value.trim(),
        label: input.controls.label.value.trim()
      }))
    };
  }
}
