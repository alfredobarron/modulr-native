import { useState } from 'react';
import { KeyboardTypeOptions, StyleProp, ViewStyle } from 'react-native';

import { BottomSheet } from '@/src/components/ui/bottom-sheet';
import { Button } from '@/src/components/ui/button';
import { Text } from '@/src/components/ui/text';
import { TextField } from '@/src/components/ui/text-field';

export type FieldEditConfig = {
  // El campo que se guarda (`schedule`, `cellphone`…): vuelve tal cual en `onSave`.
  field: string;
  title: string;
  label: string;
  value: string;
  placeholder?: string;
  hint?: string;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words';
  // Contraseña: abre vacía, oculta lo escrito y «Guardar» se prende con cualquier texto.
  secure?: boolean;
  // Lo que va pegado al final del campo («%»).
  suffix?: string;
  // Lo que se guarda a partir de lo escrito; sin él, el texto sin espacios a las orillas.
  toPayload?: (value: string) => string | number | null | undefined;
};

type FieldEditSheetProps = {
  config: FieldEditConfig | null;
  onClose: () => void;
  onSave: (field: string, value: string | number | null | undefined) => void;
  isSaving: boolean;
  errorText?: string;
  // El aire sobre «Guardar» u otro ajuste del botón (cada app trae el suyo).
  buttonStyle?: StyleProp<ViewStyle>;
};

// Editar un dato suelto con su lápiz: la hoja con su campo y «Guardar», que se prende solo si algo
// cambió. Quien la usa la cierra (`config` en null) cuando lo guardado vuelve bien; si falla, el
// error del campo va en `errorText` y la hoja sigue abierta con lo escrito.
export function FieldEditSheet({ config, onClose, onSave, isSaving, errorText, buttonStyle }: FieldEditSheetProps) {
  return (
    <BottomSheet onClose={onClose} title={config?.title} visible={!!config}>
      {/* Con key: cada campo abre con su propio borrador. */}
      {config ? (
        <FieldBody buttonStyle={buttonStyle} config={config} errorText={errorText} isSaving={isSaving} key={config.field} onSave={onSave} />
      ) : null}
    </BottomSheet>
  );
}

function FieldBody({
  config,
  onSave,
  isSaving,
  errorText,
  buttonStyle,
}: {
  config: FieldEditConfig;
  onSave: FieldEditSheetProps['onSave'];
  isSaving: boolean;
  errorText?: string;
  buttonStyle?: StyleProp<ViewStyle>;
}) {
  const [draft, setDraft] = useState(config.secure ? '' : config.value);
  const changed = config.secure ? draft.trim().length > 0 : draft.trim() !== config.value.trim();

  return (
    <>
      <TextField
        autoCapitalize={config.autoCapitalize ?? 'sentences'}
        autoFocus
        errorText={errorText}
        hint={config.hint}
        keyboardType={config.keyboardType}
        label={config.label}
        multiline={config.multiline}
        onChangeText={setDraft}
        placeholder={config.placeholder}
        secureTextEntry={config.secure}
        suffix={config.suffix ? <Text colorToken="textMuted">{config.suffix}</Text> : undefined}
        value={draft}
      />
      <Button
        disabled={!changed}
        fullWidth
        label="Guardar"
        loading={isSaving}
        onPress={() => onSave(config.field, config.toPayload ? config.toPayload(draft) : draft.trim())}
        size="lg"
        style={buttonStyle}
      />
    </>
  );
}
