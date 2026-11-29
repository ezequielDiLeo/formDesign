import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { FormsService } from './forms.service';

@Injectable({ providedIn: 'root' })
export class PublicFormsService {
  private readonly formsService = inject(FormsService);

  getConfig(formId: string): Observable<{ json: string }> {
    return this.formsService.getConfig(formId);
  }

  getImageBlob(formId: string, fileId: string): Observable<Blob> {
    return this.formsService.getImageBlob(formId, fileId);
  }

  calculate(formId: string, values: Record<string, unknown>): Observable<{ resultsJson: string }> {
    return this.formsService.calculate(formId, values);
  }

  submit(formId: string, values: Record<string, unknown>): Observable<{
    submissionId: string;
    submittedAt: string;
    resultsJson: string;
  }> {
    return this.formsService.submitForm(formId, values);
  }
}
