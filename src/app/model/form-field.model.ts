export type FieldType =
  | 'text'
  | 'email'
  | 'number'
  | 'date'
  | 'select'
  | 'checkbox'
  | 'form-title'
  | 'line'
  | 'image'
  | 'button';

export interface FormOption {
  name: string;
  value: string | number | boolean;
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  key?: string;
  x?: number;
  y?: number;
  width?: string;
  value?: string | number | boolean | Date | null;
  values?: FormOption[];
  required?: boolean;
  readonly?: boolean;
  hidden?: boolean;
  isResult?: boolean;
  fromCalculation?: boolean;
  deletable?: boolean;
  breakLine?: boolean;
  placeholder?: string;
  color?: string;
  inputColor?: string;
  backgroundColor?: string;
  fontSize?: string;
  fontFamily?: string;
  fontWeight?: string;
  textAlign?: 'left' | 'center' | 'right';
  containerAlign?: 'left' | 'center' | 'right';
  justifyContent?: 'top' | 'center' | 'bottom';
  border?: boolean;
  borderColor?: string;
  borderWidth?: string;
  borderStyle?: string;
  borderRadius?: string;
  height?: string;
  imageHeight?: string;
  objectFit?: string;
  fileId?: string;
  fileName?: string;
  src?: string;
  tempSrc?: string;
  templateGenerated?: boolean;
  open?: boolean;
  [key: string]: any;
}

export interface FormSettings {
  backgroundColor: string;
  padding: string;
  maxWidth: string;
  borderRadius: string;
  [key: string]: string;
}

export interface FormModel {
  settings: FormSettings;
  fields: FormField[];
}

export type PropertyType = 'input' | 'textarea' | 'select' | 'color' | 'checkbox';

export interface PropertyConfig {
  type: PropertyType;
  label: string;
  key: string;
  options?: Array<{ label: string; value: string | number }>;
}

export interface CalcFormTO {
  oid: string;
  name: string;
  description?: string;
  group: string;
  calcName?: string;
  updateTimestamp?: string;
  createTimestamp?: string;
}

export function stripTransientFieldState(model: FormModel): FormModel {
  return {
    ...model,
    settings: { ...model.settings },
    fields: model.fields.map(field => {
      const { tempSrc, open, ...persisted } = field;
      if (tempSrc || field.fileId) {
        delete persisted.src;
      }
      return persisted;
    })
  };
}
