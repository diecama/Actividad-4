import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { db } from '../firebaseConfig';
import { doc, updateDoc } from 'firebase/firestore';

export default function EditProductScreen({ route, navigation }) {
  const { product } = route.params;
  const [nombre, setNombre] = useState(product.nombre);
  const [descripcion, setDescripcion] = useState(product.descripcion);
  const [precio, setPrecio] = useState(
    product.precio !== undefined && product.precio !== null ? product.precio.toString() : ''
  );
  const [stock, setStock] = useState(
    product.stock !== undefined && product.stock !== null ? product.stock.toString() : ''
  );
  const [imagenURL, setImagenURL] = useState(product.imagenURL || '');
  const [categoria, setCategoria] = useState(product.categoria || '');
  const [marca, setMarca] = useState(product.marca || '');
  const [material, setMaterial] = useState(product.material || '');
  const [loading, setLoading] = useState(false);

  const handleUpdateProduct = async () => {
    if (!nombre || !descripcion || !precio || !stock) {
      Alert.alert('Campos requeridos', 'Completa todos los campos obligatorios.');
      return;
    }
    setLoading(true);
    try {
      const productRef = doc(db, 'productos', product.id);
      await updateDoc(productRef, {
        nombre,
        descripcion,
        precio: parseFloat(precio),
        stock: parseInt(stock),
        imagenURL: imagenURL.trim() !== '' ? imagenURL : null,
        categoria,
        marca,
        material,
      });
      Alert.alert('Éxito', 'Producto actualizado correctamente.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el producto.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Editar Producto</Text>
      <TextInput
        style={styles.input}
        placeholder="Nombre"
        value={nombre}
        onChangeText={setNombre}
      />
      <TextInput
        style={styles.input}
        placeholder="Descripción"
        value={descripcion}
        onChangeText={setDescripcion}
        multiline
      />
      <TextInput
        style={styles.input}
        placeholder="Precio"
        value={precio}
        onChangeText={setPrecio}
        keyboardType="decimal-pad"
      />
      <TextInput
        style={styles.input}
        placeholder="Stock"
        value={stock}
        onChangeText={setStock}
        keyboardType="number-pad"
      />
      <TextInput
        style={styles.input}
        placeholder="URL de imagen (opcional)"
        value={imagenURL}
        onChangeText={setImagenURL}
      />
      <TextInput
        style={styles.input}
        placeholder="Categoría (opcional)"
        value={categoria}
        onChangeText={setCategoria}
      />
      <TextInput
        style={styles.input}
        placeholder="Marca (opcional)"
        value={marca}
        onChangeText={setMarca}
      />
      <TextInput
        style={styles.input}
        placeholder="Material (opcional)"
        value={material}
        onChangeText={setMaterial}
      />
      <TouchableOpacity style={styles.button} onPress={handleUpdateProduct} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Guardando...' : 'Actualizar Producto'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 20 },
  input: { width: '100%', backgroundColor: '#fff', borderRadius: 8, padding: 12, marginBottom: 15, fontSize: 16 },
  button: { backgroundColor: '#D9006C', paddingVertical: 15, borderRadius: 25, alignItems: 'center', width: '100%' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
