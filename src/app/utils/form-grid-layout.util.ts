import { FormField } from '../model/form-field.model';

export function getFormFieldWidth(width?: string): string {
  return width || '100%';
}

export function getFormFieldMargin(field: FormField): string {
  switch (field.containerAlign) {
    case 'center':
      return '0 auto';
    case 'right':
      return '0 0 0 auto';
    default:
      return '0';
  }
}

export function getFormFieldGridColumn(field: FormField): string {
  const width = Number.parseFloat(field.width ?? '100');
  if (!Number.isFinite(width) || width >= 100) {
    return '1 / -1';
  }
  const columns = Math.max(1, Math.min(12, Math.ceil(width * 12 / 100)));
  return `span ${columns}`;
}
