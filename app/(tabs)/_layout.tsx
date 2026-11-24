import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { TAB_ICON_SIZE, TabBarAction, useTabBar } from '@/src/components/navigation/tab-bar';
import { toast } from '@/src/components/ui/toast';
import { useThemeColors } from '@/src/hooks/use-theme';

export default function TabsLayout() {
  const tabBar = useTabBar();
  const colors = useThemeColors();
  // El activo lleva el ícono en el acento y la etiqueta en tinta; el resto, en
  // apoyo.
  const iconColor = (focused: boolean, color: string) => (focused ? colors.primary : color);

  return (
    <Tabs screenOptions={tabBar}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Componentes',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons color={iconColor(focused, color as string)} name={focused ? 'grid' : 'grid-outline'} size={TAB_ICON_SIZE} />
          ),
        }}
      />
      {/* La acción central: no es una pestaña, es el botón principal de la app. */}
      <Tabs.Screen
        name="action"
        options={{
          title: '',
          tabBarButton: () => (
            <TabBarAction accessibilityLabel="Acción principal" icon="add" onPress={() => toast.success('La acción principal de la app')} />
          ),
        }}
      />
      <Tabs.Screen
        name="screens"
        options={{
          title: 'Pantallas',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              color={iconColor(focused, color as string)}
              name={focused ? 'phone-portrait' : 'phone-portrait-outline'}
              size={TAB_ICON_SIZE}
            />
          ),
        }}
      />
    </Tabs>
  );
}
