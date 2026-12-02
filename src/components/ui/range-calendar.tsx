import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PressableScale } from '@/src/components/ui/pressable-scale';
import { Text } from '@/src/components/ui/text';
import { fontStyle, useTheme, useThemeColors } from '@/src/hooks/use-theme';

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const CELL = 38;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const sameDay = (a: Date | null, b: Date | null) => !!a && !!b && a.getTime() === b.getTime();

type RangeCalendarProps = {
  start: Date | null;
  end: Date | null;
  // Toca el primer día y luego el último; un tercer toque empieza otro rango. Con el mismo día
  // dos veces el rango es de un día.
  onChange: (start: Date, end: Date | null) => void;
  // Los días después de este no se pueden tocar (por omisión, hoy).
  maxDate?: Date;
};

// Un mes para elegir un rango de fechas: el primer toque marca el inicio, el segundo el fin y el
// tramo se pinta. El día de hoy lleva su aro. Las flechas cambian de mes. Sin librerías: la hoja de
// fechas del teléfono no sabe de rangos.
export function RangeCalendar({ start, end, onChange, maxDate }: RangeCalendarProps) {
  const theme = useTheme();
  const colors = useThemeColors();
  const today = startOfDay(new Date());
  const limit = startOfDay(maxDate ?? today);
  const [month, setMonth] = useState(() => {
    const base = end ?? start ?? today;
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  while (cells.length % 7) cells.push(null);
  const canNext = new Date(month.getFullYear(), month.getMonth() + 1, 1) <= limit;

  const pick = (day: Date) => {
    if (!start || end) {
      onChange(day, null);
    } else if (day < start) {
      onChange(day, start);
    } else {
      onChange(start, day);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <PressableScale
          accessibilityLabel="Mes anterior"
          hitSlop={8}
          onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          style={[styles.arrow, { borderColor: colors.border }]}>
          <Ionicons color={colors.text} name="chevron-back" size={18} />
        </PressableScale>
        <Text style={fontStyle(theme, 'display')}>
          {MONTHS[month.getMonth()]} {month.getFullYear()}
        </Text>
        <PressableScale
          accessibilityLabel="Mes siguiente"
          disabled={!canNext}
          hitSlop={8}
          onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
          style={[styles.arrow, { borderColor: colors.border, opacity: canNext ? 1 : 0.35 }]}>
          <Ionicons color={colors.text} name="chevron-forward" size={18} />
        </PressableScale>
      </View>
      <View style={styles.row}>
        {WEEKDAYS.map((day, index) => (
          <Text colorToken="textMuted" key={index} style={[styles.weekday, fontStyle(theme, 'bold')]} variant="micro">
            {day}
          </Text>
        ))}
      </View>
      {Array.from({ length: cells.length / 7 }, (_, week) => (
        <View key={week} style={styles.row}>
          {cells.slice(week * 7, week * 7 + 7).map((day, index) => {
            if (!day) return <View key={index} style={styles.cell} />;
            const isStart = sameDay(day, start);
            const isEnd = sameDay(day, end);
            const inside = !!start && !!end && day > start && day < end;
            const edge = isStart || isEnd;
            const disabled = day > limit;
            return (
              <PressableScale
                accessibilityLabel={`${day.getDate()} de ${MONTHS[day.getMonth()].toLowerCase()}`}
                accessibilityState={{ disabled, selected: edge }}
                disabled={disabled}
                key={index}
                onPress={() => pick(day)}
                style={[
                  styles.cell,
                  inside || (edge && start && end && !sameDay(start, end)) ? { backgroundColor: colors.primarySoft } : null,
                  isStart && end && !sameDay(start, end) ? styles.leftCap : null,
                  isEnd && !sameDay(start, end) ? styles.rightCap : null,
                ]}>
                <View
                  style={[
                    styles.dot,
                    edge ? { backgroundColor: colors.text } : null,
                    sameDay(day, today) && !edge ? { borderColor: colors.primary, borderWidth: 1.5 } : null,
                  ]}>
                  <Text
                    style={[
                      edge ? fontStyle(theme, 'bold') : null,
                      { color: edge ? colors.surface : disabled ? colors.textMuted : colors.text, opacity: disabled ? 0.45 : 1 },
                    ]}
                    variant="caption">
                    {day.getDate()}
                  </Text>
                </View>
              </PressableScale>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  arrow: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  cell: {
    alignItems: 'center',
    flex: 1,
    height: CELL,
    justifyContent: 'center',
  },
  dot: {
    alignItems: 'center',
    borderRadius: CELL / 2,
    height: CELL - 4,
    justifyContent: 'center',
    width: CELL - 4,
  },
  head: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  leftCap: {
    borderBottomLeftRadius: CELL / 2,
    borderTopLeftRadius: CELL / 2,
  },
  rightCap: {
    borderBottomRightRadius: CELL / 2,
    borderTopRightRadius: CELL / 2,
  },
  row: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
  },
  wrap: {
    gap: 2,
  },
});
