import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { db } from '../firebaseConfig';
import { collection, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';

export default function OrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'pedidos'));
        const ordersList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setOrders(ordersList);
      } catch (error) {
        console.error("Error al obtener pedidos: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
     return (
      <View style={[stylesOrders.container, stylesOrders.loader]}>
        <ActivityIndicator size="large" color="#D9006C" />
      </View>
    );
  }



  return (
    <View style={stylesOrders.container}>
      {orders.length > 0 ? (
        <FlatList
          data={orders}
          renderItem={({ item }) => (
            <View style={stylesOrders.orderContainer}>
              <Text style={stylesOrders.orderId}>Pedido ID: {item.id}</Text>
              <Text style={stylesOrders.orderDate}>Fecha: {item.fecha ? new Date(item.fecha.seconds * 1000).toLocaleString() : 'N/A'}</Text>
              <Text style={[stylesOrders.orderStatus, item.estado === 'Procesando' ? stylesOrders.statusProcesando : stylesOrders.statusOtro]}>{item.estado}</Text>
              <Text style={stylesOrders.orderTotal}>Total: ${item.total ? item.total.toFixed(2) : '0.00'}</Text>
              <View style={stylesOrders.productsList}>
                <Text style={stylesOrders.productsTitle}>Productos:</Text>
                {Array.isArray(item.productos) && item.productos.map(p => (
                  <View key={p.id} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={stylesOrders.productItem}>{p.nombre} (x{p.quantity})</Text>
                    <Text style={stylesOrders.productItem}>${p.precio.toFixed(2)} c/u</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          keyExtractor={item => item.id}
        />
      ) : <Text style={stylesOrders.emptyText}>Aún no tienes pedidos.</Text>}
    </View>
  );
}

const stylesOrders = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: '#121212' },
  loader: { justifyContent: 'center', alignItems: 'center' },
  orderContainer: { backgroundColor: '#1E1E1E', padding: 15, marginVertical: 8, borderRadius: 10 },
  orderId: { fontSize: 12, color: '#A0A0A0' },
  orderDate: { fontSize: 14, marginVertical: 4, color: '#E0E0E0' },
  orderStatus: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  statusProcesando: { color: '#FFD700' },
  statusOtro: { color: '#4CAF50' },
  orderTotal: { fontSize: 16, fontWeight: 'bold', marginTop: 4, color: '#FFFFFF' },
  productsList: { marginTop: 10, borderTopWidth: 1, borderColor: '#333', paddingTop: 10 },
  productsTitle: { fontSize: 14, fontWeight: 'bold', marginBottom: 5, color: '#FFFFFF' },
  productItem: { fontSize: 14, color: '#E0E0E0' },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 18, color: '#A0A0A0' },
});
