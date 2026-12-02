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

  // El bloque invertido: un resumen que pesa más que las tarjetas (fondo oscuro en claro,
  // un tono abajo del fondo en oscuro), con su letra y su letra de apoyo.
  inverse: string;
  inverseText: string;
  inverseMuted: string;
  /** Lo que se lee pero ya no cuenta en el bloque invertido: lo tachado. */
  inverseFaint: string;
  /** El conteo dentro de una pastilla encendida (fondo de tinta). */
  pillCountOn: string;
  // La barra del bloque invertido: lo firme, lo que sigue en curso y el riel apagado.
  inverseAccent: string;
  inverseAccentSoft: string;
  inverseTrack: string;
  /** El filete que separa el pie del bloque invertido. */
  inverseLine: string;
  /** Lo que pide atención o va bien dentro del bloque invertido (atrasados, a tiempo). */
  inverseWarn: string;
  inverseGood: string;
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
  // El nombre que encabeza una ficha (una persona, un lugar): entre `headline` y `subtitle`.
  | 'headlineSmall'
  | 'subtitle'
  | 'cardTitle'
  | 'title'
  | 'body'
  // El cuerpo en negritas: el nombre o el título de un renglón de lista.
  | 'bodyStrong'
  | 'caption'
  // La letra más chica: ejes de una gráfica, días del mapa de calor, el cambio en una celda, el
  // número de un paso.
  | 'micro'
  | 'label'
  | 'labelStrong'
  | 'fieldLabel'
  | 'button'
  | 'buttonSmall'
  | 'tab'
  | 'data'
  | 'price'
  // El rótulo chico en mayúsculas que encabeza una tarjeta o una sección («DETALLES», «HOY»).
  | 'overline'
  // Cifras que se leen de lejos: la grande de un resumen y la de en medio.
  | 'figure'
  | 'figureMedium'
  | 'figureSmall';

export type TypeToken = {
  font: FontRole;
  size: number;
  lineHeight: number;
  letterSpacing?: number;
  // Cifras del mismo ancho, para montos y horas en columna.
  tabular?: boolean;
  // Todo en mayúsculas (el rótulo `overline`): el texto se escribe normal y el tema lo sube.
  uppercase?: boolean;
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
    // El bloque invertido (`SummaryBlock`); sin él, el de la tarjeta.
    block?: number;
  };
  size: {
    // Alto de botón y campo, en tres tamaños
    control: { sm: number; md: number; lg: number };
    // Ícono dentro de un botón
    icon: number;
    // Un botón que mide distinto que el campo del mismo tamaño (p. ej. el principal, `lg`, un poco
    // más alto que el campo para leerse como el principal). Sin él, el de `control`.
    button?: Partial<Record<Size, number>>;
    // El círculo de un botón de solo ícono (`iconOnly`), si no es del alto del control.
    iconButton?: Partial<Record<Size, number>>;
  };
  // La tarjeta (`Card`): su contorno y su relleno. Una marca de tarjetas sin filete pone 0.
  card: {
    borderWidth: number;
    paddingHorizontal: number;
    paddingVertical: number;
  };
  // Las pastillas de filtro (`FilterPills`): su alto, si el conteo va en su cápsula (`capsule`) o
  // suelto junto a la etiqueta (`loose`), y si la letra va en negritas.
  pills: {
    height: number;
    count: 'capsule' | 'loose';
    strong: boolean;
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
    // `boxed`: regresar va en un círculo con filete, como los botones del header.
    backStyle?: 'plain' | 'boxed';
  };
  tabBar: {
    // `floating`: cápsula separada del borde. `docked`: pegada al fondo.
    variant: 'floating' | 'docked';
    height: number;
    radius: number;
    sideMargin: number;
    bottomMargin: number;
    // La cápsula flotante: `translucent` deja ver el contenido que pasa por detrás;
    // `solid` es una tarjeta (no se confunde con las tarjetas que pasan debajo).
    material?: 'translucent' | 'solid';
    // La pestaña activa dentro de una píldora del tinte del acento, con la etiqueta en
    // el color de enlace.
    activePill?: boolean;
    // El radio de esa píldora (por omisión, el de la barra).
    activeRadius?: number;
  };
};

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export type ThemeOverrides = DeepPartial<Theme>;
