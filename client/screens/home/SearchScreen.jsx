import React, { useState } from 'react';
import { View, FlatList, StyleSheet, TextInput, Text } from 'react-native';
import { searchProducts } from '../../api/product.api';
import ProductCard from '../../components/ProductCard';
import Loader from '../../components/Loader';
import { Ionicons } from '@expo/vector-icons';

const SearchScreen = ({ navigation }) => {
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const data = await searchProducts(query);
      setProducts(data.products);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
        <View style={styles.header}>
            <View style={styles.searchBar}>
                <Ionicons name="search" size={20} color="#666" style={{ marginRight: 10 }} />
                <TextInput
                    style={styles.input}
                    placeholder="Search products..."
                    value={query}
                    onChangeText={setQuery}
                    onSubmitEditing={handleSearch}
                    returnKeyType="search"
                    autoFocus
                />
            </View>
        </View>

        {loading ? (
            <Loader />
        ) : (
            <FlatList
                data={products}
                keyExtractor={(item) => item._id}
                renderItem={({ item }) => (
                    <ProductCard
                        product={item}
                        onPress={() => navigation.navigate('ProductDetails', { productId: item._id })}
                    />
                )}
                numColumns={2}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    searched ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No products found matching "{query}"</Text>
                        </View>
                    ) : null
                }
            />
        )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
      padding: 15,
      backgroundColor: '#fff',
      borderBottomWidth: 1,
      borderBottomColor: '#eee',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f1f1',
    borderRadius: 8,
    paddingHorizontal: 15,
    height: 45,
  },
  input: {
      flex: 1,
      height: '100%',
      fontSize: 16,
  },
  listContent: {
    padding: 10,
  },
  emptyContainer: {
      padding: 40,
      alignItems: 'center',
  },
  emptyText: {
      fontSize: 16,
      color: '#888',
      textAlign: 'center',
  },
});

export default SearchScreen;
