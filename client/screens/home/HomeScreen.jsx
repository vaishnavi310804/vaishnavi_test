import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { getProducts, getCategories } from '../../api/product.api';
import ProductCard from '../../components/ProductCard';
import Loader from '../../components/Loader';
import { Ionicons } from '@expo/vector-icons';

const HomeScreen = ({ navigation }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
        setLoading(true);
        const [productsData, categoriesData] = await Promise.all([
            getProducts(),
            getCategories()
        ]);
        setProducts(productsData.products);
        setCategories(categoriesData);
    } catch (error) {
        console.log('Error fetching home data', error);
    } finally {
        setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const renderHeader = () => (
    <View style={styles.header}>
        <TouchableOpacity style={styles.searchBar} onPress={() => navigation.navigate('Search')} activeOpacity={0.7}>
            <Ionicons name="search" size={20} color="#6B7280" />
            <Text style={styles.searchText}>Search products...</Text>
        </TouchableOpacity>
        
        <View style={styles.categoriesContainer}>
            <Text style={styles.sectionTitle}>Categories</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {categories.map((cat, index) => (
                    <TouchableOpacity 
                        key={index} 
                        style={styles.categoryChip}
                        onPress={() => navigation.navigate('Category', { category: cat })}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.categoryText}>{cat}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
        <Text style={styles.sectionTitle}>Featured Products</Text>
    </View>
  );

  if (loading && !refreshing) return <Loader />;

  return (
    <View style={styles.container}>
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
        ListHeaderComponent={renderHeader}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4DA3FF']} tintColor="#4DA3FF" />}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  listContent: {
    padding: 12,
  },
  header: {
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  searchText: {
    marginLeft: 12,
    color: '#9CA3AF',
    fontSize: 15,
  },
  categoriesContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    color: '#1F2937',
  },
  categoryChip: {
    backgroundColor: '#EAF4FF',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#4DA3FF',
  },
  categoryText: {
    fontWeight: '600',
    color: '#1E6FD9',
    fontSize: 14,
  },
});

export default HomeScreen;