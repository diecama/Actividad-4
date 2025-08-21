import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { db } from '../firebaseConfig';
import { collection, addDoc, serverTimestamp, doc, getDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { useCart } from '../context/CartContext';

export default function CartScreen({ navigation }) {
  const { items, clearCart, total } = useCart();

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      Alert.alert("Tu carrito está vacío", "Añade productos antes de finalizar el pedido.");
      return;
    }
    try {
      // Validar stock actual en Firestore
      let stockOk = true;
      let outOfStockItems = [];
      let invalidProducts = [];
      for (const item of items) {
        const productRef = doc(db, 'productos', item.id);
        const productSnap = await getDoc(productRef);
        if (!productSnap.exists()) {
          stockOk = false;
          invalidProducts.push(item.nombre);
        } else {
          const stock = productSnap.data().stock;
          if (typeof stock !== 'number' || stock < item.quantity) {
            stockOk = false;
            outOfStockItems.push(item.nombre);
          }
        }
      }
      if (invalidProducts.length > 0) {
        Alert.alert('Producto no encontrado', `No existe en la base de datos: ${invalidProducts.join(', ')}`);
        return;
      }
      if (outOfStockItems.length > 0) {
        Alert.alert('Stock insuficiente', `No hay suficiente stock para: ${outOfStockItems.join(', ')}`);
        return;
      }
      // Actualizar stock en Firestore (transacción/batch)
      const batch = writeBatch(db);
      for (const item of items) {
        const productRef = doc(db, 'productos', item.id);
        const productSnap = await getDoc(productRef);
        const stock = productSnap.data().stock;
        batch.update(productRef, { stock: stock - item.quantity });
      }
      await batch.commit();
      Alert.alert("Stock actualizado", "El stock de los productos ha sido descontado correctamente.");

      const orderProducts = items.map(item => ({ id: item.id, nombre: item.nombre, precio: item.precio, quantity: item.quantity }));
      await addDoc(collection(db, 'pedidos'), {
        productos: orderProducts,
        estado: 'Procesando',
        fecha: serverTimestamp(),
        total: total,
      });
      Alert.alert("¡Pedido Confirmado!", "Tu pedido ha sido recibido y se enviará discretamente.");
      clearCart();
      navigation.navigate('Orders');
    } catch (error) {
      console.error("Error al realizar el pedido: ", error);
      Alert.alert("Error", `No se pudo registrar el pedido.\n${error && error.message ? error.message : error}`);
    }
  };

  return (
    <View style={stylesCart.container}>
      {items.length > 0 ? (
        <>
          <FlatList
            data={items}
            renderItem={({ item }) => (
              <View style={stylesCart.cartItem}>
                <Text style={stylesCart.itemName}>{item.nombre} (x{item.quantity})</Text>
                <Text style={stylesCart.itemPrice}>${(item.precio * item.quantity).toFixed(2)}</Text>
              </View>
            )}
            keyExtractor={item => item.id}
            ListFooterComponent={<Text style={stylesCart.total}>Total: ${total.toFixed(2)}</Text>}
          />
          <View style={stylesCart.buttonContainer}>
            <TouchableOpacity style={stylesCart.checkoutButton} onPress={handlePlaceOrder}>
              <Text style={stylesCart.checkoutButtonText}>Finalizar Compra Discreta</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : <Text style={stylesCart.emptyText}>Tu carrito de deseos está vacío.</Text>}
    </View>
  );
}

const stylesCart = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: '#121212' },
  cartItem: { backgroundColor: '#1E1E1E', padding: 15, marginVertical: 5, borderRadius: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemName: { fontSize: 16, color: '#FFFFFF' },
  itemPrice: { fontSize: 16, fontWeight: 'bold', color: '#FFFFFF' },
  total: { fontSize: 22, fontWeight: 'bold', textAlign: 'right', marginTop: 20, marginRight: 10, color: '#D9006C' },
  buttonContainer: { padding: 20 },
  checkoutButton: { backgroundColor: '#D9006C', paddingVertical: 15, borderRadius: 25, alignItems: 'center' },
  checkoutButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 18, color: '#A0A0A0' },
});
