import { FieldType, FormField, PropertyConfig } from '../model/form-field.model';
import { BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS, FONTS, IMAGE_SIZES, LINE_STYLE, LINE_THICKNESS } from './combo.constants';

type PropertyOption = NonNullable<PropertyConfig['options']>;

const selectOptions = (values: string[]): PropertyOption =>
  values.map(value => ({ label: value, value }));

export const COMMON_PROPERTIES: PropertyConfig[] = [
  { type: 'input', label: 'Etiqueta', key: 'label' },
  { type: 'select', label: 'Ancho', key: 'width', options: selectOptions(['25%', '33%', '50%', '66%', '75%', '100%']) },
  { type: 'select', label: 'Alineación', key: 'textAlign', options: selectOptions(['left', 'center', 'right']) },
  { type: 'select', label: 'Alineación del contenedor', key: 'containerAlign', options: selectOptions(['left', 'center', 'right']) },
  { type: 'select', label: 'Tipografía', key: 'fontFamily', options: selectOptions(FONTS) },
  { type: 'select', label: 'Tamaño de fuente', key: 'fontSize', options: selectOptions(FONT_SIZES) },
  { type: 'select', label: 'Grosor de fuente', key: 'fontWeight', options: selectOptions(FONT_WEIGHTS) },
  { type: 'color', label: 'Color de texto', key: 'color' },
  { type: 'checkbox', label: 'Salto de línea', key: 'breakLine' },
  { type: 'checkbox', label: 'Visible', key: 'hidden' }
];

export const FIELD_PROPERTIES: Partial<Record<FieldType, PropertyConfig[]>> = {
  text: [
    { type: 'input', label: 'Clave', key: 'key' },
    { type: 'input', label: 'Placeholder', key: 'placeholder' },
    { type: 'checkbox', label: 'Obligatorio', key: 'required' },
    { type: 'color', label: 'Color de entrada', key: 'inputColor' },
    { type: 'checkbox', label: 'Mostrar borde', key: 'border' },
    { type: 'color', label: 'Color borde', key: 'borderColor' }
  ],
  email: [
    { type: 'input', label: 'Clave', key: 'key' },
    { type: 'input', label: 'Placeholder', key: 'placeholder' },
    { type: 'checkbox', label: 'Obligatorio', key: 'required' },
    { type: 'color', label: 'Color de entrada', key: 'inputColor' }
  ],
  number: [
    { type: 'input', label: 'Clave', key: 'key' },
    { type: 'input', label: 'Placeholder', key: 'placeholder' },
    { type: 'checkbox', label: 'Obligatorio', key: 'required' },
    { type: 'color', label: 'Color de entrada', key: 'inputColor' }
  ],
  date: [
    { type: 'input', label: 'Clave', key: 'key' },
    { type: 'checkbox', label: 'Obligatorio', key: 'required' }
  ],
  select: [
    { type: 'input', label: 'Clave', key: 'key' },
    { type: 'input', label: 'Placeholder', key: 'placeholder' },
    { type: 'checkbox', label: 'Obligatorio', key: 'required' }
  ],
  checkbox: [
    { type: 'input', label: 'Clave', key: 'key' },
    { type: 'checkbox', label: 'Obligatorio', key: 'required' }
  ],
  'form-title': [
    { type: 'select', label: 'Alineación vertical', key: 'justifyContent', options: selectOptions(['top', 'center', 'bottom']) }
  ],
  line: [
    { type: 'select', label: 'Grosor', key: 'height', options: selectOptions(LINE_THICKNESS) },
    { type: 'select', label: 'Estilo', key: 'borderStyle', options: selectOptions(LINE_STYLE) },
    { type: 'color', label: 'Color de línea', key: 'color' }
  ],
  image: [
    { type: 'select', label: 'Altura', key: 'imageHeight', options: selectOptions(IMAGE_SIZES) },
    { type: 'select', label: 'Ajuste de imagen', key: 'objectFit', options: selectOptions(['cover', 'contain', 'fill']) },
    { type: 'select', label: 'Radio de borde', key: 'borderRadius', options: selectOptions(BORDER_RADIUS) }
  ],
  button: [
    { type: 'color', label: 'Color de fondo', key: 'backgroundColor' },
    { type: 'color', label: 'Color de texto', key: 'color' },
    { type: 'select', label: 'Radio de borde', key: 'borderRadius', options: selectOptions(BORDER_RADIUS) }
  ]
};

export const DEFAULT_FIELD_VALUES: Partial<Record<FieldType, Partial<FormField>>> = {
  text: { width: '100%', fontSize: '16px', fontFamily: 'Arial', fontWeight: '500', border: true, borderColor: '#ccc', textAlign: 'center' },
  email: { width: '100%', fontSize: '16px', fontFamily: 'Arial', fontWeight: '500', border: true, borderColor: '#ccc', textAlign: 'center' },
  number: { width: '100%', fontSize: '16px', fontFamily: 'Arial', fontWeight: '500', border: true, borderColor: '#ccc', textAlign: 'center' },
  date: { width: '100%', fontSize: '16px', fontFamily: 'Arial', fontWeight: '500', border: true, borderColor: '#ccc', textAlign: 'center' },
  select: { width: '100%', fontSize: '16px', fontFamily: 'Arial', fontWeight: '500', border: true, borderColor: '#ccc', textAlign: 'center' },
  checkbox: { width: '100%', fontSize: '16px', fontFamily: 'Arial', fontWeight: '500', textAlign: 'center' },
  'form-title': { width: '100%', fontSize: '24px', fontFamily: 'Arial', fontWeight: '700', color: '#111111', textAlign: 'left', justifyContent: 'center' },
  line: { width: '100%', height: '2px', borderStyle: 'solid', color: '#000000' },
  image: { width: '100%', imageHeight: '152px', objectFit: 'cover', borderRadius: '6px' },
  button: { width: '100%', fontSize: '16px', fontFamily: 'Arial', fontWeight: '600', color: '#ffffff', backgroundColor: '#2563eb', borderRadius: '4px', breakLine: true }
};
