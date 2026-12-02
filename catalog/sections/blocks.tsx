import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Section } from '@/catalog/pieces';
import { Avatar } from '@/src/components/ui/avatar';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Collapsible } from '@/src/components/ui/collapsible';
import { DestructiveTextButton } from '@/src/components/ui/destructive-text-button';
import { IdentityBlock } from '@/src/components/ui/identity-block';
import { FloatingIconButton, MapHint } from '@/src/components/ui/map-top-bar';
import { SectionCard } from '@/src/components/ui/section-card';
import { SegmentedControl } from '@/src/components/ui/segmented-control';
import { Status } from '@/src/components/ui/status';
import { SummaryBlock, SummaryFooter, SummaryStat } from '@/src/components/ui/summary-block';
import { Text } from '@/src/components/ui/text';
import { toast } from '@/src/components/ui/toast';
import { useTheme, useThemeColors } from '@/src/hooks/use-theme';

const VIEWS = [
  { key: 'dia', label: 'Día' },
  { key: 'semana', label: 'Semana' },
  { key: 'mes', label: 'Mes' },
] as const;

const QUESTIONS = [
  { key: 'cambiar', title: '¿Puedo cambiar la fecha de entrega?', body: 'Sí, mientras la tarea no esté terminada. El cambio le llega a quien la tiene.' },
  { key: 'borrar', title: '¿Qué pasa si elimino una tarea?', body: 'Se borra con sus notas y no se puede deshacer.' },
];

export function BlocksSections() {
  const theme = useTheme();
  const colors = useThemeColors();
  const [view, setView] = useState<(typeof VIEWS)[number]['key']>('semana');
  const [open, setOpen] = useState<string | null>('cambiar');

  return (
    <>
      <Section
        file="src/components/ui/summary-block.tsx"
        note="El resumen que pesa más que las tarjetas: fondo invertido y sus cifras. Se arma con piezas."
        title="Bloque de resumen">
        <SummaryBlock
          footer={<SummaryFooter action={{ label: '31 tareas', onPress: () => toast.success('Abriste la lista') }} text="Miembro desde marzo" />}
          title="Esta semana">
          <View style={styles.stats}>
            <SummaryStat label="Terminadas" size="lg" value="24" />
            <SummaryStat label="Atrasadas" tone="warn" value="3" />
            <SummaryStat label="A tiempo" tone="good" value="89 %" />
            <SummaryStat align="end" label="Canceladas" tone="faint" value="2" />
          </View>
        </SummaryBlock>
      </Section>

      <Section
        file="src/components/ui/section-card.tsx"
        note="Una parte de una ficha en su tarjeta: el rótulo en mayúsculas y, si la hay, su acción como enlace."
        title="Tarjeta de sección">
        <SectionCard action={{ label: 'Cambiar', onPress: () => toast.success('Cambiar') }} title="Responsable">
          <View style={styles.person}>
            <Avatar name="Luis Rentería" size={40} />
            <View style={styles.flex}>
              <Text variant="bodyStrong">Luis Rentería</Text>
              <Text colorToken="textMuted" variant="caption">
                Diseño
              </Text>
            </View>
          </View>
        </SectionCard>
        <SectionCard action={{ icon: 'pencil', label: 'Editar el horario', onPress: () => toast.success('Editar') }} title="Horario">
          <Text colorToken="body">Lunes a viernes, de 9:00 a 18:00.</Text>
        </SectionCard>
        <SectionCard tone="warning" trailing={<Status label="Atrasada" tone="warning" />} title="Entrega">
          <Text colorToken="body">Con un tono, su filete pide atención.</Text>
        </SectionCard>
      </Section>

      <Section
        file="src/components/ui/identity-block.tsx"
        note="Quién es: el avatar con su nombre y su rol. Igual en la tarjeta de la sesión y en las hojas de cuenta."
        title="Identidad">
        <Card>
          <IdentityBlock
            layout="row"
            name="María Robles"
            subtitle="Coordinadora"
            trailing={<Button icon="log-out-outline" iconOnly label="Cerrar sesión" size="sm" variant="secondary" />}
          />
        </Card>
        <Card>
          <IdentityBlock caption="Último uso: hoy 8:10" name="María Robles" subtitle="maria@ejemplo.com" title="¿Eres María Robles?" />
        </Card>
      </Section>

      <Section
        file="src/components/ui/collapsible.tsx"
        note="Una parte que se abre y se cierra. Quien la usa guarda cuál está abierta, para abrir una a la vez."
        title="Plegable">
        {QUESTIONS.map((item) => (
          <Card key={item.key}>
            <Collapsible
              expanded={open === item.key}
              header={<Text variant="bodyStrong">{item.title}</Text>}
              onToggle={() => setOpen(open === item.key ? null : item.key)}>
              <Text colorToken="body">{item.body}</Text>
            </Collapsible>
          </Card>
        ))}
      </Section>

      <Section
        file="src/components/ui/segmented-control.tsx"
        note="Dos a cuatro vistas de lo mismo, una a la vez. Para más, o para varias, los filtros."
        title="Control segmentado">
        <SegmentedControl onChange={setView} options={VIEWS} value={view} />
      </Section>

      <Section
        file="src/components/ui/badge.tsx"
        note="Algo pendiente: el punto de «sin leer» o la cápsula con el conteo, encima de un ícono."
        title="Insignia">
        <View style={styles.row}>
          <View>
            <Button icon="notifications-outline" iconOnly label="Avisos" variant="secondary" />
            <Badge count={3} style={styles.badge} />
          </View>
          <View>
            <Button icon="chatbubble-outline" iconOnly label="Mensajes" variant="secondary" />
            <Badge count={120} style={styles.badge} />
          </View>
          <View>
            <Button icon="mail-outline" iconOnly label="Correo" variant="secondary" />
            <Badge style={styles.dot} tone="danger" />
          </View>
        </View>
      </Section>

      <Section
        file="src/components/ui/map-top-bar.tsx"
        note="Lo que flota sobre un mapa a pantalla completa: la barra de arriba (MapTopBar), los círculos y la pista."
        title="Sobre un mapa">
        <View style={[styles.map, { backgroundColor: colors.surfaceMuted, borderRadius: theme.radius.card }]}>
          <View style={styles.mapRow}>
            <FloatingIconButton accessibilityLabel="Regresar" icon={theme.icons.back} onPress={() => toast.success('Regresar')} />
            <FloatingIconButton accessibilityLabel="Centrar el mapa" icon="locate-outline" onPress={() => toast.success('Centrar')} />
          </View>
          <MapHint text="Mueve el mapa hasta dejar el pin en la puerta." />
          <MapHint text="Falta el punto para poder guardar." tone="warning" />
        </View>
      </Section>

      <Section
        file="src/components/ui/destructive-text-button.tsx"
        note="Lo que borra o cancela algo entero, hasta abajo de la pantalla: texto en tinta, centrado. Siempre confirma."
        title="Acción destructiva al pie">
        <DestructiveTextButton label="Eliminar el proyecto" onPress={() => toast.success('Aquí se confirmaría')} />
      </Section>
    </>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    right: -6,
    top: -6,
  },
  dot: {
    position: 'absolute',
    right: 2,
    top: 2,
  },
  flex: {
    flex: 1,
  },
  map: {
    gap: 12,
    padding: 12,
  },
  mapRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  person: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'space-between',
  },
});
