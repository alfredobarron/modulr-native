import { Redirect } from 'expo-router';

// Esta ruta solo existe para darle su lugar al botón central del menú
// (`TabBarAction`). No muestra nada: si alguien llega aquí, regresa al inicio.
export default function ActionTab() {
  return <Redirect href="/" />;
}
