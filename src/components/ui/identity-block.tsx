import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/src/components/ui/avatar';
import { Text } from '@/src/components/ui/text';
import { fontStyle, useTheme } from '@/src/hooks/use-theme';

type IdentityBlockProps = {
  // De quién es el avatar (la inicial sale de aquí).
  name?: string | null;
  photoUrl?: string | null;
  // Lo que se lee en grande; sin él, el nombre («¿Eres Ana Ruiz?»).
  title?: string;
  // El renglón de abajo: el rol, el correo, una explicación.
  subtitle?: ReactNode;
  // Un renglón más, chico y apagado («Último uso: hoy 8:10»).
  caption?: ReactNode;
  //   row     Avatar a la izquierda y el texto a su lado, como el renglón de
  //           quién tiene la sesión en una pantalla de cuenta; `trailing` va a la derecha.
  //   center  Todo centrado y apilado, como encabezado de una hoja de cuenta.
  layout?: 'row' | 'center';
  // Solo en `center`: `lg` es la pregunta de una hoja (`headline`); `md`, un nombre de 22.
  size?: 'md' | 'lg';
  trailing?: ReactNode;
};

// Quién es: el avatar de 56 con su nombre y su rol. Lo comparten la tarjeta de
// la sesión y las hojas de cuenta («Tu cuenta», «¿Eres tú?»), para que
// la persona se vea igual en las tres.
export function IdentityBlock({
  name,
  photoUrl,
  title,
  subtitle,
  caption,
  layout = 'center',
  size = 'md',
  trailing,
}: IdentityBlockProps) {
  const theme = useTheme();
  const heading = title ?? name ?? '';
  const avatar = <Avatar name={name ?? undefined} photoUrl={photoUrl ?? undefined} size={56} />;

  if (layout === 'row') {
    return (
      <View style={styles.row}>
        {avatar}
        <View style={styles.rowCopy}>
          <Text numberOfLines={1} style={fontStyle(theme, 'display')} variant="cardTitle">
            {heading}
          </Text>
          {subtitle ? (
            <Text colorToken="textMuted" numberOfLines={1} variant="caption">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {trailing}
      </View>
    );
  }

  return (
    <View style={styles.center}>
      {avatar}
      <Text
        accessibilityRole="header"
        style={[styles.centered, styles.centerTitle]}
        // `md`: el nombre de 22, en la letra de títulos (`figureMedium`); `lg`, la pregunta.
        variant={size === 'md' ? 'figureMedium' : 'headline'}>
        {heading}
      </Text>
      {subtitle ? (
        <Text colorToken="body" style={styles.centered}>
          {subtitle}
        </Text>
      ) : null}
      {caption ? (
        <Text colorToken="textMuted" style={styles.centered} variant="caption">
          {caption}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // 12 del avatar al nombre y 6 entre lo demás.
  center: {
    alignItems: 'center',
    gap: 6,
    paddingTop: 8,
  },
  centerTitle: {
    marginTop: 6,
  },
  centered: {
    textAlign: 'center',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  rowCopy: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
});
