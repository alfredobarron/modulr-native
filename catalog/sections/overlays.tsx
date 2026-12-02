import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Section } from '@/catalog/pieces';
import { Avatar } from '@/src/components/ui/avatar';
import { BottomSheet } from '@/src/components/ui/bottom-sheet';
import { ConfirmSheet } from '@/src/components/ui/confirm-sheet';
import { Button } from '@/src/components/ui/button';
import { FieldEditSheet, type FieldEditConfig } from '@/src/components/ui/field-edit-sheet';
import { gallery } from '@/src/components/ui/image-gallery';
import { OptionSheet } from '@/src/components/ui/option-sheet';
import { PressableScale } from '@/src/components/ui/pressable-scale';
import { SearchSheet, SheetRow } from '@/src/components/ui/search-sheet';
import { Text } from '@/src/components/ui/text';
import { TextField } from '@/src/components/ui/text-field';
import { toast } from '@/src/components/ui/toast';

// Fotos de muestra de un servicio público de imágenes de relleno.
const PHOTOS = ['modulr-1', 'modulr-2', 'modulr-3', 'modulr-4'].map((seed) => ({
  id: seed,
  uri: `https://picsum.photos/seed/${seed}/900/1200`,
}));

const PRIORITIES = [
  { key: 'alta', label: 'Alta', description: 'Se avisa a todo el equipo', icon: 'flame-outline' },
  { key: 'normal', label: 'Normal', icon: 'remove-outline' },
  { key: 'baja', label: 'Baja', disabled: true, disabledHint: 'No aplica a tareas con fecha', icon: 'arrow-down-outline' },
] as const;

const PEOPLE = [
  { id: '1', name: 'María Robles', role: 'Diseño' },
  { id: '2', name: 'Luis Rentería', role: 'Desarrollo' },
  { id: '3', name: 'Ana Sofía Méndez', role: 'Diseño' },
  { id: '4', name: 'José Ángel Peña', role: 'Ventas' },
];

const PHONE_FIELD: FieldEditConfig = {
  field: 'phone',
  title: 'Celular',
  label: 'Celular',
  value: '55 5555 0142',
  keyboardType: 'phone-pad',
  hint: '«Guardar» se prende solo si algo cambió.',
};

export function OverlaysSections() {
  const [sheet, setSheet] = useState<'simple' | 'form' | 'locked' | 'confirm' | 'option' | 'search' | null>(null);
  const [priority, setPriority] = useState<(typeof PRIORITIES)[number]['key']>('normal');
  const [query, setQuery] = useState('');
  const [field, setField] = useState<FieldEditConfig | null>(null);
  const close = () => setSheet(null);
  const people = PEOPLE.filter((person) => person.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <Section
        file="src/components/ui/confirm-sheet.tsx"
        note="Para confirmar lo que borra, quita o desactiva. Es la regla: nunca la alerta del sistema. El botón toma el estilo destructivo de la marca."
        title="Confirmar">
        <View style={styles.row}>
          <Button label="Eliminar la tarea" onPress={() => setSheet('confirm')} variant="secondary" />
        </View>

        <ConfirmSheet
          confirmLabel="Sí, eliminarla"
          message="Se borra con sus notas y no se puede deshacer."
          onClose={close}
          onConfirm={close}
          title="¿Eliminar esta tarea?"
          visible={sheet === 'confirm'}
        />
      </Section>

      <Section
        file="src/components/ui/bottom-sheet.tsx"
        note="Lo que se elige o se confirma sin salir de la pantalla. Se cierra arrastrando, tocando fuera o con la «x»."
        title="Hoja inferior">
        <View style={styles.row}>
          <Button label="Simple" onPress={() => setSheet('simple')} variant="secondary" />
          <Button label="Con formulario" onPress={() => setSheet('form')} variant="secondary" />
          <Button label="Sin cerrar" onPress={() => setSheet('locked')} variant="secondary" />
        </View>

        <BottomSheet onClose={close} title="Revisar el contrato" visible={sheet === 'simple'}>
          <Text colorToken="body">Dentro de una hoja el contenido va plano, sin tarjetas: la hoja ya es la superficie.</Text>
        </BottomSheet>

        <BottomSheet
          footer={<Button fullWidth label="Guardar nota" onPress={close} size="lg" />}
          onClose={close}
          title="Agregar una nota"
          visible={sheet === 'form'}>
          <TextField hint="El botón queda fijo y sube con el teclado." label="Nota" multiline placeholder="Lo que haga falta saber." />
        </BottomSheet>

        <BottomSheet
          dismissible={false}
          footer={
            <>
              <Button fullWidth label="Sí, eliminar" onPress={close} size="lg" variant="danger" />
              <Button fullWidth label="Volver" onPress={close} size="lg" variant="secondary" />
            </>
          }
          onClose={close}
          title="¿Eliminar esta tarea?"
          visible={sheet === 'locked'}>
          <Text colorToken="body">No se puede deshacer. Esta hoja no se cierra arrastrando ni tocando fuera: hay que responder.</Text>
        </BottomSheet>
      </Section>

      <Section
        file="src/components/ui/option-sheet.tsx"
        note="La hoja de «elige una»: renglones con palomita en la elegida, con descripción, ícono y opciones apagadas con su porqué."
        title="Hoja de opciones">
        <View style={styles.row}>
          <Button label={`Prioridad: ${PRIORITIES.find((item) => item.key === priority)?.label}`} onPress={() => setSheet('option')} variant="secondary" />
        </View>
        <OptionSheet
          note="Vale para todas las tareas del proyecto."
          onClose={close}
          onSelect={setPriority}
          options={PRIORITIES}
          selected={priority}
          title="Prioridad"
          visible={sheet === 'option'}
        />
      </Section>

      <Section
        file="src/components/ui/search-sheet.tsx"
        note="La hoja de buscar y elegir: título, buscador y lista, con renglones SheetRow en grupo y sus rótulos."
        title="Hoja de búsqueda">
        <View style={styles.row}>
          <Button label="Asignar a alguien" onPress={() => setSheet('search')} variant="secondary" />
        </View>
        <SearchSheet
          emptyContent={
            <Text colorToken="textMuted" style={styles.center}>
              Nadie se llama así.
            </Text>
          }
          grouped
          items={people}
          keyExtractor={(person) => person.id}
          onChangeSearch={setQuery}
          onClose={() => {
            close();
            setQuery('');
          }}
          onSelect={(person) => toast.success(`Asignada a ${person.name}`)}
          renderItem={(person) => <SheetRow caption={person.role} leading={<Avatar name={person.name} size={36} />} title={person.name} />}
          searchPlaceholder="Buscar persona"
          searchValue={query}
          title="Asignar a"
          visible={sheet === 'search'}
        />
      </Section>

      <Section
        file="src/components/ui/field-edit-sheet.tsx"
        note="Editar un dato suelto con su lápiz: la hoja con su campo y «Guardar»."
        title="Editar un dato">
        <View style={styles.row}>
          <Button icon="pencil" label="Editar celular" onPress={() => setField(PHONE_FIELD)} variant="secondary" />
        </View>
        <FieldEditSheet
          config={field}
          isSaving={false}
          onClose={() => setField(null)}
          onSave={(_, value) => {
            toast.success(`Guardado: ${value}`);
            setField(null);
          }}
        />
      </Section>

      <Section
        file="src/components/ui/image-gallery.tsx"
        note="El visor de fotos a pantalla completa. Se desliza sin fin y se abre desde cualquier parte."
        title="Visor de fotos">
        <View style={styles.row}>
          {PHOTOS.map((photo, index) => (
            <PressableScale accessibilityLabel={`Ver foto ${index + 1}`} key={photo.id} onPress={() => gallery.show([...PHOTOS], index)}>
              <Avatar name="Foto" photoUrl={photo.uri} shape="rounded" size={72} />
            </PressableScale>
          ))}
        </View>
      </Section>
    </>
  );
}

const styles = StyleSheet.create({
  center: {
    paddingVertical: 24,
    textAlign: 'center',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
});
