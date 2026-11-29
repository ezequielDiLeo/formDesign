import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Calculation,
  CalculationExecution,
  CalculationPage,
  CalculationPayload,
  CalculationPreviewPayload,
  CalculationTableQuery
} from '../model/calculation.model';
import { CalcFormTO } from '../model/form-field.model';

export interface FormsDashboardOverview {
  totalForms: number;
  calculationCount: number;
  updatedThisMonth: number;
  recentForms: CalcFormTO[];
}

export interface FormsTableParams {
  filter: string | null;
  page: number;
  size: number;
  sort: keyof CalcFormTO;
  inverse: boolean;
  total: number;
}

export interface FormsTableQuery {
  filter?: string;
  page: number;
  size: number;
  orderField?: keyof CalcFormTO;
  inverse?: boolean;
}

export interface CalculationParameter {
  name: string;
  label?: string;
  type: number;
  required?: boolean;
  values?: Array<{ name: string; value: string | number | boolean }>;
  defaultValue?: string | number | boolean | null;
}

export interface CalculationDefinition {
  oid: string;
  group: string;
  name: string;
  description: string;
  calcVersion: number;
  validSince: string | null;
  validUntil: string | null;
  isDraft: boolean;
  executionParameters: CalculationParameter[];
  resultsFields: string[];
}

export interface CalculationDetails extends Omit<Calculation, 'executionParameters'> {
  executionParameters: CalculationParameter[];
}

@Injectable({ providedIn: 'root' })
export class FormsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl.replace(/\/$/, '');

  readonly formsTableParams = signal<FormsTableParams>({
    filter: null,
    page: 1,
    size: 10,
    sort: 'name',
    inverse: false,
    total: 0
  });

  getDashboardOverview(): Observable<FormsDashboardOverview> {
    return this.http.get<FormsDashboardOverview>(`${this.apiUrl}/dashboard/overview`);
  }

  getTableForms(query: FormsTableQuery): Observable<{ data: CalcFormTO[]; total: number }> {
    let params = new HttpParams()
      .set('page', query.page)
      .set('size', query.size);
    if (query.filter) {
      params = params.set('filter', query.filter);
    }
    if (query.orderField) {
      params = params.set('orderField', query.orderField);
    }
    if (query.inverse !== undefined) {
      params = params.set('inverse', query.inverse);
    }
    return this.http.get<{ data: CalcFormTO[]; total: number }>(`${this.apiUrl}/forms`, { params });
  }

  updateFormsTableParams(params: Partial<FormsTableParams>): void {
    this.formsTableParams.update(current => ({ ...current, ...params }));
  }

  getById(id: string): Observable<CalcFormTO> {
    return this.http.get<CalcFormTO>(`${this.apiUrl}/forms/${encodeURIComponent(id)}`);
  }

  getCalcsTable(query: CalculationTableQuery): Observable<{ data: CalculationDefinition[]; total: number }> {
    return this.http.get<{ data: CalculationDefinition[]; total: number }>(
      `${this.apiUrl}/calculations`,
      { params: this.calculationParams(query) }
    );
  }

  getCalculations(query: CalculationTableQuery): Observable<CalculationPage> {
    return this.http.get<CalculationPage>(`${this.apiUrl}/calculations`, {
      params: this.calculationParams(query)
    });
  }

  getCalc(id: string): Observable<CalculationDetails> {
    return this.http.get<CalculationDetails>(
      `${this.apiUrl}/calculations/${encodeURIComponent(id)}`
    );
  }

  createCalculation(payload: CalculationPayload): Observable<CalculationDetails> {
    return this.http.post<CalculationDetails>(`${this.apiUrl}/calculations`, payload);
  }

  updateCalculation(id: string, payload: CalculationPayload): Observable<CalculationDetails> {
    return this.http.put<CalculationDetails>(
      `${this.apiUrl}/calculations/${encodeURIComponent(id)}`,
      payload
    );
  }

  deleteCalculation(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/calculations/${encodeURIComponent(id)}`);
  }

  previewCalculation(payload: CalculationPreviewPayload): Observable<CalculationExecution> {
    return this.http.post<CalculationExecution>(`${this.apiUrl}/calculations/preview`, payload);
  }

  executeCalculation(id: string, values: Record<string, number>): Observable<CalculationExecution> {
    return this.http.post<CalculationExecution>(
      `${this.apiUrl}/calculations/${encodeURIComponent(id)}/execute`,
      { values }
    );
  }

  getConfig(id: string): Observable<{ json: string }> {
    return this.http.get<{ json: string }>(
      `${this.apiUrl}/forms/${encodeURIComponent(id)}/config`
    );
  }

  saveConfig(id: string, json: string): Observable<void> {
    return this.http.put<void>(
      `${this.apiUrl}/forms/${encodeURIComponent(id)}/config`,
      { json }
    );
  }

  create(payload: Pick<CalcFormTO, 'name' | 'description' | 'group'>): Observable<CalcFormTO> {
    return this.http.post<CalcFormTO>(`${this.apiUrl}/forms`, payload);
  }

  update(id: string, payload: Partial<Pick<CalcFormTO, 'name' | 'description' | 'group'>>): Observable<CalcFormTO> {
    return this.http.put<CalcFormTO>(
      `${this.apiUrl}/forms/${encodeURIComponent(id)}`,
      payload
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/forms/${encodeURIComponent(id)}`);
  }

  uploadImage(formId: string, file: File): Observable<{ fileId: string }> {
    const body = new FormData();
    body.append('file', file, file.name);
    return this.http.post<{ fileId: string }>(
      `${this.apiUrl}/forms/${encodeURIComponent(formId)}/images`,
      body
    );
  }

  getImageBlob(fileId: string): Observable<Blob>;
  getImageBlob(formId: string, fileId: string): Observable<Blob>;
  getImageBlob(formOrFileId: string, fileId?: string): Observable<Blob> {
    const path = fileId
      ? `/forms/${encodeURIComponent(formOrFileId)}/images/${encodeURIComponent(fileId)}`
      : `/images/${encodeURIComponent(formOrFileId)}`;
    return this.http.get(`${this.apiUrl}${path}`, { responseType: 'blob' });
  }

  calculate(
    formId: string,
    values: Record<string, unknown>,
    _preview = false
  ): Observable<{ resultsJson: string }> {
    return this.http.post<{ resultsJson: string }>(
      `${this.apiUrl}/forms/${encodeURIComponent(formId)}/calculate`,
      { values }
    );
  }

  submitForm(formId: string, values: Record<string, unknown>): Observable<{
    submissionId: string;
    submittedAt: string;
    resultsJson: string;
  }> {
    return this.http.post<{
      submissionId: string;
      submittedAt: string;
      resultsJson: string;
    }>(`${this.apiUrl}/forms/${encodeURIComponent(formId)}/submit`, { values });
  }

  getResponses(after: string): Observable<{ data: Array<{
    id: string;
    formId: string;
    formName: string;
    submittedAt: string;
  }> }> {
    return this.http.get<{ data: Array<{
      id: string;
      formId: string;
      formName: string;
      submittedAt: string;
    }> }>(`${this.apiUrl}/responses`, { params: new HttpParams().set('after', after) });
  }

  private calculationParams(query: CalculationTableQuery): HttpParams {
    let params = new HttpParams()
      .set('page', query.page)
      .set('size', query.size);
    if (query.filter) {
      params = params.set('filter', query.filter);
    }
    if (query.orderField) {
      params = params.set('orderField', query.orderField);
    }
    if (query.inverse !== undefined) {
      params = params.set('inverse', query.inverse);
    }
    if (query.exactMatch !== undefined) {
      params = params.set('exactMatch', query.exactMatch);
    }
    if (query.isDraft !== undefined) {
      params = params.set('isDraft', query.isDraft);
    }
    return params;
  }
}
