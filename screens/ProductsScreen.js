import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Image, Alert } from 'react-native';
import { db } from '../firebaseConfig';
import { collection, getDocs } from 'firebase/firestore';
import { useCart } from '../context/CartContext';

export default function ProductsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart, items } = useCart();


  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const querySnapshot = await getDocs(collection(db, 'productos'));
        const productsList = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProducts(productsList);
      } catch (error) {
        console.error("Error al obtener productos: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);


  if (loading) {
    return (
      <View style={[styles.container, styles.loader]}>
        <ActivityIndicator size="large" color="#D9006C" />
      </View>
    );
  }

  const renderProduct = ({ item }) => {
    // Buscar cuántos hay en el carrito
    const cartItem = items.find(i => i.id === item.id);
    const quantityInCart = cartItem ? cartItem.quantity : 0;

    const handleAddToCart = () => {
      if (!item.stock || item.stock === 0) {
        Alert.alert('Sin stock', 'Este producto no tiene stock disponible.');
        return;
      }
      if (quantityInCart >= item.stock) {
        Alert.alert('Stock insuficiente', 'No puedes agregar más de lo disponible en stock.');
        return;
      }
      addToCart(item);
    };

    return (
      <View style={styles.productContainer}>
        {item.imagenURL && (
          <Image source={{ uri: item.imagenURL }} style={styles.productImage} />
        )}
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{item.nombre}</Text>
          <Text style={styles.productDescription}>{item.descripcion}</Text>
          {item.categoria && <Text style={styles.productMeta}>Categoría: {item.categoria}</Text>}
          {item.marca && <Text style={styles.productMeta}>Marca: {item.marca}</Text>}
          {item.material && <Text style={styles.productMeta}>Material: {item.material}</Text>}
          <Text style={styles.productPrice}>${item.precio && item.precio.toFixed ? item.precio.toFixed(2) : item.precio}</Text>
          <Text style={styles.productStock}>Stock: {item.stock}</Text>
          <TouchableOpacity
            style={{ backgroundColor: '#4CAF50', paddingVertical: 6, paddingHorizontal: 14, borderRadius: 8, alignSelf: 'flex-start', marginTop: 8 }}
            onPress={() => navigation.navigate('EditProduct', { product: item })}
          >
            <Text style={{ color: '#fff', fontWeight: 'bold' }}>Editar</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={[styles.addButton, !item.stock || quantityInCart >= item.stock ? styles.addButtonDisabled : null]}
          onPress={handleAddToCart}
          disabled={!item.stock || quantityInCart >= item.stock}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddProduct')}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
      <View style={styles.footerButtons}>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.navigate('Cart')}>
           <Text style={styles.footerButtonText}>Ver Carrito</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.footerButton} onPress={() => navigation.navigate('Orders')}>
           <Text style={styles.footerButtonText}>Mis Pedidos</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  productMeta: { fontSize: 13, color: '#A0A0A0', marginTop: 2 },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 25,
    backgroundColor: '#D9006C',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    zIndex: 10,
  },
  fabText: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
    marginTop: -2,
  },
  loader: { justifyContent: 'center', alignItems: 'center' },
  productContainer: { backgroundColor: '#1E1E1E', padding: 15, marginVertical: 8, marginHorizontal: 16, borderRadius: 10, flexDirection: 'row', alignItems: 'center' },
  productImage: { width: 80, height: 80, borderRadius: 10, marginRight: 15 },
  productInfo: { flex: 1 },
  productName: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  productDescription: { fontSize: 14, color: '#A0A0A0', marginTop: 4 },
  productPrice: { fontSize: 16, fontWeight: 'bold', color: '#D9006C', marginTop: 8 },
  addButton: { backgroundColor: '#D9006C', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
  addButtonDisabled: { backgroundColor: '#888' },
  productStock: { fontSize: 14, color: '#FFD700', marginTop: 4 },
  addButtonText: { color: '#FFFFFF', fontSize: 24, fontWeight: 'bold' },
  footerButtons: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#1E1E1E', paddingVertical: 15, borderTopWidth: 1, borderColor: '#333' },
  footerButton: { backgroundColor: '#D9006C', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 25 },
  footerButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 25,
    backgroundColor: '#D9006C',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    zIndex: 10,
  },
  fabText: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
    marginTop: -2,
  },
});
