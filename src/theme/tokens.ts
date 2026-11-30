import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { TextStyle } from 'react-native';

export type IconName = ComponentProps<typeof Ionicons>['name'];

// ---------------------------------------------------------------------------
// Contrato del tema de Modulr. Todo lo que una marca puede vestir vive aquí:
// colores, letras, escala de texto, espacios, radios, tamaños, movimiento y la
// forma del menú. Los componentes NO escriben ningún valor propio: lo leen del
// tema. Una marca parte de `modulrTheme` y cambia solo lo que quiere con
// `createTheme` (src/theme/create-theme.ts).
// ---------------------------------------------------------------------------

// Los dos colores que ninguna marca cambia: el botón blanco del interruptor y
// el visor de fotos, que es negro con letra blanca sea cual sea el tema.
export const fixed = {
  black: '#000000',
  white: '#FFFFFF',
} as const;

export type Palette = {
  // Superficies
  background: string;
  surface: string;
  surfaceMuted: string;
  surfaceNeutral: string;

  // Texto: tinta, cuerpo y apoyo
  text: string;
  body: string;
  textMuted: string;

  // Bordes: el de tarjetas y el fuerte (campos y botones secundarios, ≥3:1)
  border: string;
  borderStrong: string;

  // Marca: el acento (lo activo), su tinte y su versión para texto
  primary: string;
  primarySoft: string;
  link: string;

  // Botón principal, y el contorno del secundario
  buttonBackground: string;
  buttonText: string;
  buttonOutline: string;

  // Estados: color, su versión para texto (`Ink`) y su tinte de fondo. Los
  // tintes van OPACOS: un botón con tinte flota sobre contenido que scrollea.
  green: string;
  greenInk: string;
  greenTint: string;
  red: string;
  redInk: string;
  redTint: string;
  amber: string;
  amberInk: string;
  amberTint: string;
  blue: string;
  blueInk: string;
  blueTint: string;
  off: string;

  // El velo detrás de una hoja
  scrim: string;
};

export type ColorToken = keyof Palette;

// Vocabulario común de los componentes. Las mismas tres palabras significan lo
// mismo en todos: `size` es el alto del control, `tone` es el significado
// (qué tan delicado o qué estado) y `variant`, cuánto pesa a la vista.
export type Size = 'sm' | 'md' | 'lg';
export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info';

// Una letra es una familia, un peso o los dos: con fuentes propias el peso va
// en la familia (`Archivo-Bold`); con la del sistema, en `weight`.
export type FontToken = {
  family?: string;
  weight?: TextStyle['fontWeight'];
};

// Los cuatro pesos de la letra de lectura, y tres papeles que una marca puede
// vestir con otra familia: `display` (el título de la pantalla), `heading`
// (títulos de sección y de tarjeta) y `numeric` (cifras).
export type FontRole = 'regular' | 'medium' | 'semiBold' | 'bold' | 'display' | 'heading' | 'numeric';

export type TextVariant =
  | 'display'
  | 'headline'
  | 'subtitle'
  | 'cardTitle'
  | 'title'
  | 'body'
  | 'caption'
  | 'label'
  | 'labelStrong'
  | 'fieldLabel'
  | 'button'
  | 'buttonSmall'
  | 'tab'
  | 'data'
  | 'price';

export type TypeToken = {
  font: FontRole;
  size: number;
  lineHeight: number;
  letterSpacing?: number;
  // Cifras del mismo ancho, para montos y horas en columna.
  tabular?: boolean;
};

export type Theme = {
  name: string;
  colors: { light: Palette; dark: Palette };
  fonts: Record<FontRole, FontToken>;
  type: Record<TextVariant, TypeToken>;
  spacing: {
    // Márgenes de pantalla
    screenHorizontal: number;
    screenTop: number;
    screenBottom: number;
    scrollBottom: number;
    // Aire entre el header fijo y el primer bloque
    headerGap: number;
    // Ritmo vertical entre bloques y entre tarjetas de una lista
    gap: number;
    // Interior de una tarjeta
    cardPadding: number;
    cardGap: number;
    // Interior horizontal de un botón o un campo
    controlHorizontal: number;
  };
  radius: {
    control: number;
    card: number;
    sheet: number;
    button: number;
    pill: number;
  };
  size: {
    // Alto de botón y campo, en tres tamaños
    control: { sm: number; md: number; lg: number };
    // Ícono dentro de un botón
    icon: number;
  };
  border: {
    width: number;
    // Grosor del contorno que debe leerse como control: el botón secundario.
    emphasis: number;
  };
  motion: {
    pressScale: number;
    pressDuration: number;
    disabledOpacity: number;
  };
  // Cómo se viste lo que borra o quita al confirmarlo (`ConfirmSheet`): con el
  // tono de peligro del tema (`danger`) o sobrio, en contorno (`secondary`).
  destructive: {
    variant: 'danger' | 'secondary';
  };
  // Cómo dice un `Button` que está cargando: el indicador del sistema (`spinner`) o tres puntos que
  // se encienden uno tras otro (`dots`), en el color de su letra.
  button: {
    loading: 'spinner' | 'dots';
  };
  // El recuadro del ícono de un `ListItem`: `neutral` gris con el ícono en tinta; `accent` del tinte
  // del acento con el ícono en el color de enlace.
  listItem: {
    chip: 'neutral' | 'accent';
  };
  // El buscador de una lista (`SearchField`): `field` con la caja de un campo; `pill` en píldora del
  // alto de un botón, con el filete de las tarjetas.
  search: {
    shape: 'field' | 'pill';
  };
  // Los íconos que una marca puede cambiar sin tocar los componentes.
  icons: {
    // Regresar: el del header, el de la pantalla de entrar y el que flota
    // sobre un mapa a pantalla completa.
    back: IconName;
  };
  tabBar: {
    // `floating`: cápsula separada del borde. `docked`: pegada al fondo.
    variant: 'floating' | 'docked';
    height: number;
    radius: number;
    sideMargin: number;
    bottomMargin: number;
  };
};

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export type ThemeOverrides = DeepPartial<Theme>;
