import type { DateTimePickerChangeEvent, DateTimePickerEvent } from '@react-native-community/datetimepicker';

/**
 * `onChange` del selector de fecha quedó obsoleto (datetimepicker 9.2): ahora son
 * `onValueChange` y `onDismiss`. Esto los arma a partir del manejador de antes, que recibe el
 * evento con su `type` ('set' o 'dismissed'), para no cambiar cada pantalla.
 *
 *   <DateTimePicker {...pickerEvents(handleChange)} value={…} />
 */
export function pickerEvents(handler: (event: DateTimePickerEvent, date?: Date) => void) {
  return {
    onValueChange: (event: DateTimePickerChangeEvent, date: Date) =>
      handler({ type: 'set', nativeEvent: event.nativeEvent }, date),
    onDismiss: () => handler({ type: 'dismissed', nativeEvent: { timestamp: Date.now(), utcOffset: 0 } }),
  };
}
