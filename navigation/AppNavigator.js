import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import ProductsScreen from '../screens/ProductsScreen';
import CartScreen from '../screens/CartScreen';
import OrdersScreen from '../screens/OrdersScreen';
import AddProductScreen from '../screens/AddProductScreen';
import EditProductScreen from '../screens/EditProductScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Products"
        screenOptions={{
          headerStyle: { backgroundColor: '#1E1E1E', borderBottomWidth: 1, borderBottomColor: '#333' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
  <Stack.Screen name="Products" component={ProductsScreen} options={{ title: 'Catálogo Privado' }} />
  <Stack.Screen name="Cart" component={CartScreen} options={{ title: 'Carrito de Deseos' }} />
  <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: 'Mis Pedidos Discretos' }} />
  <Stack.Screen name="AddProduct" component={AddProductScreen} options={{ title: 'Agregar Producto' }} />
  <Stack.Screen name="EditProduct" component={EditProductScreen} options={{ title: 'Editar Producto' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
