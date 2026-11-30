import { Ionicons } from '@expo/vector-icons';
import { Ref, useState } from 'react';
import type { StyleProp, TextInputInstance, TextInputProps, ViewStyle } from 'react-native';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { TextField } from '@/src/components/ui/text-field';
import { useTheme, useThemeColors } from '@/src/hooks/use-theme';

type SearchFieldProps = Pick<TextInputProps, 'autoCapitalize' | 'onBlur' | 'onFocus'> & {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  // Nombre para lector de pantalla («Buscar tareas»).
  label?: string;
  //   surface  Sobre el fondo de una pantalla: la caja blanca.
  //   sunken   Dentro de una tarjeta o una hoja blanca: del gris del fondo y sin borde.
  tone?: 'surface' | 'sunken';
  // Para enfocarlo desde fuera (abrir una hoja con el teclado listo).
  ref?: Ref<TextInputInstance>;
  // Lo que cambia la caja desde fuera: un borde de error.
  containerStyle?: StyleProp<ViewStyle>;
};

// El buscador de una lista: un `TextField` sin etiqueta a la vista, con la
// lupa y, cuando hay texto, la «x» que lo limpia de un toque. Su forma la pone
// el tema (`search.shape`): la caja de un campo o una píldora.
export function SearchField({
  value,
  onChangeText,
  placeholder = 'Buscar',
  label = 'Buscar',
  tone = 'surface',
  autoCapitalize = 'none',
  onFocus,
  onBlur,
  ref,
  containerStyle,
}: SearchFieldProps) {
  const theme = useTheme();
  const colors = useThemeColors();
  const [focused, setFocused] = useState(false);
  const pill = theme.search.shape === 'pill';

  return (
    <TextField
      autoCapitalize={autoCapitalize}
      autoCorrect={false}
      containerStyle={[
        // En píldora el borde es el filete de las tarjetas y, enfocado, la tinta: el color de
        // enlace se confunde con el de error en una marca roja.
        pill
          ? {
              borderColor: focused ? colors.text : colors.border,
              borderRadius: theme.radius.pill,
              minHeight: theme.size.control.md,
            }
          : null,
        tone === 'sunken' ? { backgroundColor: colors.background, borderColor: 'transparent' } : null,
        containerStyle,
      ]}
      hideLabel
      label={label}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      onChangeText={onChangeText}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      placeholder={placeholder}
      prefix={<Ionicons color={colors.textMuted} name="search" size={18} />}
      ref={ref}
      returnKeyType="search"
      style={pill ? { paddingVertical: 10 } : null}
      suffix={
        value.length > 0 ? (
          <PressableScale accessibilityLabel="Borrar búsqueda" hitSlop={12} onPress={() => onChangeText('')}>
            <Ionicons color={colors.textMuted} name="close-circle" size={20} />
          </PressableScale>
        ) : undefined
      }
      value={value}
    />
  );
}
