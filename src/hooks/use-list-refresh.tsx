import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshControl } from 'react-native';

import { useThemeColors } from '@/src/hooks/use-theme';

/**
 * Tirar hacia abajo para refrescar, para el `refreshControl` de una lista.
 *
 * Acompaña al polling, no lo reemplaza: el polling mantiene la pantalla viva
 * sin tocarla, y el gesto existe para la duda puntual —«esto que veo, ¿ya está
 * actualizado?»— que sin él solo se resuelve esperando al siguiente ciclo.
 *
 * El estado es propio y no `query.isRefetching`: ese también se enciende con
 * cada refetch del polling, así que el indicador aparecería solo en cada ciclo
 * sin que nadie lo hubiera pedido.
 */
export function useListRefreshControl(
  refresh: () => Promise<unknown>,
  /**
   * Cuánto baja el indicador. Con el header fijo de Modulr la lista arranca
   * debajo de él: sin esto el indicador sale tapado por el header.
   */
  progressViewOffset?: number
) {
  const colors = useThemeColors();
  const [isRefreshing, setIsRefreshing] = useState(false);

  // La pantalla pasa una arrow nueva en cada render. Guardarla en una ref deja
  // `onRefresh` estable, que es lo que hace que el memo de abajo sirva de algo.
  const refreshRef = useRef(refresh);

  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  const onRefresh = useCallback(() => {
    setIsRefreshing(true);
    void Promise.resolve(refreshRef.current()).finally(() => setIsRefreshing(false));
  }, []);

  // El elemento se memoiza a proposito: en Android el `RefreshControl` envuelve
  // la lista en un `SwipeRefreshLayout` nativo, y devolver un elemento nuevo en
  // cada render lo re-adjunta. En una pantalla con buscador dentro del header
  // eso le quita el foco al campo y cierra el teclado.
  return useMemo(
    () => (
      <RefreshControl
        colors={[colors.primary]}
        onRefresh={onRefresh}
        progressBackgroundColor={colors.surface}
        progressViewOffset={progressViewOffset}
        refreshing={isRefreshing}
        tintColor={colors.primary}
      />
    ),
    [colors.primary, colors.surface, isRefreshing, onRefresh, progressViewOffset]
  );
}
