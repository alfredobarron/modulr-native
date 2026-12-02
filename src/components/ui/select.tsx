import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { FieldButton, FieldFrame } from '@/src/components/ui/field';
import { ListItem } from '@/src/components/ui/list-item';
import { OptionSheet } from '@/src/components/ui/option-sheet';
import { PressableScale } from '@/src/components/ui/pressable-scale';
import { Text } from '@/src/components/ui/text';
import { fontStyle, useTheme, useThemeColors } from '@/src/hooks/use-theme';

export type SelectOption<V extends string | number = string> = {
  value: V;
  label: string;
  // Segundo renglón de la opción («Av. Independencia 214»).
  caption?: string;
  // Lo que dice el botón cuando está elegida, si es distinto del renglón de la
  // hoja: la hoja dice «Un día» y el botón «Por día».
  shortLabel?: string;
  // El ícono del renglón en la hoja, en su ficha cuadrada.
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  // No se puede elegir; `disabledHint` dice por qué y toma el lugar de `caption`.
  disabled?: boolean;
  disabledHint?: string;
};

type SelectProps<V extends string | number> = {
  //   field  Un campo de formulario: etiqueta arriba y caja con borde.
  //   row    Un renglón de menú (ícono, nombre, lo elegido y flecha), para ir
  //          dentro de una `Card` o un `ListGroup` junto a otros ajustes.
  //   chip   Un botón compacto (ícono, lo elegido y flecha; 40 de alto) para
  //          los filtros de arriba de una pantalla: la semana, el rango.
  variant?: 'field' | 'row' | 'chip';
  // Solo en `chip`: su lugar en la fila (`flex`).
  style?: StyleProp<ViewStyle>;
  // Solo en `row`: flecha a la derecha del renglón. Sin ella por defecto.
  chevron?: boolean;
  label: string;
  hideLabel?: boolean;
  placeholder?: string;
  options: readonly SelectOption<V>[];
  value: V | null;
  onChange: (value: V) => void;
  hint?: string;
  errorText?: string | null;
  disabled?: boolean;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  // Título de la hoja; sin él, la etiqueta.
  sheetTitle?: string;
  // Buscador sobre la lista. Por sí solo filtra las opciones por su texto.
  searchable?: boolean;
  searchPlaceholder?: string;
  // Para buscar en el servidor: recibe lo escrito y quien usa el Select le
  // pasa las `options` ya filtradas. Con `onSearch` el filtro local se apaga.
  onSearch?: (text: string) => void;
  loading?: boolean;
  // Qué decir cuando no hay opciones.
  emptyText?: string;
};

// El selector de un formulario: un campo que abre una hoja con las opciones.
// Nunca un picker nativo ni una alerta. Se ve como un campo más (misma caja
// que `TextField`) y la opción elegida lleva palomita.
export function Select<V extends string | number>({
  variant = 'field',
  style,
  chevron = false,
  label,
  hideLabel,
  placeholder = 'Elegir',
  options,
  value,
  onChange,
  hint,
  errorText,
  disabled = false,
  icon,
  sheetTitle,
  searchable = false,
  searchPlaceholder = 'Buscar',
  onSearch,
  loading = false,
  emptyText = 'Sin resultados',
}: SelectProps<V>) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value) ?? null;
  // Lo que dice el botón: la etiqueta corta si la opción la trae.
  const selectedText = selected ? (selected.shortLabel ?? selected.label) : null;

  // La hoja es la de «elige una» de Modulr: los mismos renglones con palomita en toda la app.
  const sheet = (
    <OptionSheet
      emptyText={emptyText}
      loading={loading}
      onClose={() => setOpen(false)}
      onSearch={onSearch}
      onSelect={onChange}
      options={options.map((option) => ({
        key: option.value,
        label: option.label,
        description: option.caption,
        icon: option.icon,
        disabled: option.disabled,
        disabledHint: option.disabledHint,
      }))}
      searchable={searchable}
      searchPlaceholder={searchPlaceholder}
      selected={value}
      title={sheetTitle ?? label}
      visible={open}
    />
  );

  if (variant === 'row') {
    return (
      <>
        <ListItem
          accessibilityLabel={selectedText ? `${label}: ${selectedText}` : label}
          chevron={chevron}
          dimmed={disabled}
          icon={icon}
          meta={selectedText ?? placeholder}
          onPress={disabled ? undefined : () => setOpen(true)}
          title={label}
          variant="plain"
        />
        {sheet}
      </>
    );
  }

  if (variant === 'chip') {
    return (
      <>
        <SelectChip
          accessibilityLabel={selectedText ? `${label}: ${selectedText}` : label}
          disabled={disabled}
          icon={icon}
          onPress={() => setOpen(true)}
          style={style}
          value={selectedText ?? placeholder}
        />
        {sheet}
      </>
    );
  }

  return (
    <FieldFrame disabled={disabled} errorText={errorText} hideLabel={hideLabel} hint={hint} label={label}>
      <FieldButton
        accessibilityLabel={selectedText ? `${label}: ${selectedText}` : label}
        disabled={disabled}
        error={Boolean(errorText)}
        icon={icon}
        onPress={() => setOpen(true)}
        placeholder={placeholder}
        value={selectedText}
      />
      {sheet}
    </FieldFrame>
  );
}

type SelectChipProps = {
  value: string;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  accessibilityLabel?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

// El botón de `Select` en `chip`. Se exporta para cuando lo que abre no es una
// lista de opciones (un calendario, una hoja con datos propios): mismo botón,
// otra hoja.
export function SelectChip({ value, icon, onPress, accessibilityLabel, disabled = false, style }: SelectChipProps) {
  const theme = useTheme();
  const colors = useThemeColors();

  return (
    <PressableScale
      accessibilityLabel={`${accessibilityLabel ?? value}. Cambiar`}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: theme.radius.control,
          borderWidth: theme.border.width,
          opacity: disabled ? theme.motion.disabledOpacity : 1,
        },
        style,
      ]}>
      {icon ? <Ionicons color={colors.textMuted} name={icon} size={16} /> : null}
      <Text numberOfLines={1} style={[styles.chipText, fontStyle(theme, 'bold')]} variant="caption">
        {value}
      </Text>
      <Ionicons color={colors.textMuted} name="chevron-down" size={15} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    minHeight: 40,
    minWidth: 0,
    paddingHorizontal: 10,
  },
  chipText: {
    flex: 1,
  },
});
