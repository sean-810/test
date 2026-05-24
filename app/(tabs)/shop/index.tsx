import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ScrollView,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Star, X, ShoppingCart, Package, Check } from 'lucide-react-native';
import { medicalSupplies, supplyCategories, MedicalSupply } from '@/mocks/medicalSupplies';

export default function ShopScreen() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState<MedicalSupply | null>(null);
  const [cart, setCart] = useState<string[]>([]);

  const filteredSupplies = useMemo(() => {
    return medicalSupplies.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory]);

  const addToCart = (id: string) => {
    if (!cart.includes(id)) {
      setCart([...cart, id]);
    }
  };

  const isInCart = (id: string) => cart.includes(id);

  const renderSupplyCard = ({ item }: { item: MedicalSupply }) => (
    <TouchableOpacity
      style={styles.supplyCard}
      onPress={() => setSelectedItem(item)}
      activeOpacity={0.7}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.image }} style={styles.supplyImage} />
        {!item.inStock && (
          <View style={styles.outOfStockBadge}>
            <Text style={styles.outOfStockText}>Out of Stock</Text>
          </View>
        )}
        {item.originalPrice && (
          <View style={styles.saleBadge}>
            <Text style={styles.saleText}>SALE</Text>
          </View>
        )}
      </View>
      <View style={styles.supplyInfo}>
        <Text style={styles.supplyName} numberOfLines={2}>
          {item.name}
        </Text>
        <View style={styles.ratingRow}>
          <Star size={12} color="#FFB800" fill="#FFB800" />
          <Text style={styles.ratingText}>{item.rating}</Text>
          <Text style={styles.reviewsText}>({item.reviews})</Text>
        </View>
        <View style={styles.priceRow}>
          <Text style={styles.supplyPrice}>${item.price}</Text>
          {item.originalPrice && (
            <Text style={styles.originalPrice}>${item.originalPrice}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Medical Shop</Text>
            <Text style={styles.headerSubtitle}>Equipment & supplies for healthcare</Text>
          </View>
          <TouchableOpacity style={styles.cartButton}>
            <ShoppingCart size={24} color="#007AFF" />
            {cart.length > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cart.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Search size={20} color="#8E8E93" />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search equipment..."
          placeholderTextColor="#8E8E93"
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoriesContainer}
        contentContainerStyle={styles.categoriesContent}
      >
        {supplyCategories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryChip,
              selectedCategory === category && styles.categoryChipActive,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryText,
                selectedCategory === category && styles.categoryTextActive,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredSupplies}
        renderItem={renderSupplyCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.suppliesList}
        columnWrapperStyle={styles.suppliesRow}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Package size={48} color="#8E8E93" />
            <Text style={styles.emptyText}>No items found</Text>
          </View>
        }
      />

      <Modal
        visible={selectedItem !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedItem(null)}
      >
        {selectedItem && (
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => setSelectedItem(null)}
                style={styles.closeButton}
              >
                <X size={24} color="#1C1C1E" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              <Image source={{ uri: selectedItem.image }} style={styles.modalImage} />
              
              <View style={styles.modalInfo}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{selectedItem.category}</Text>
                </View>
                
                <Text style={styles.modalTitle}>{selectedItem.name}</Text>

                <View style={styles.modalStats}>
                  <View style={styles.statItem}>
                    <Star size={16} color="#FFB800" fill="#FFB800" />
                    <Text style={styles.statValue}>{selectedItem.rating}</Text>
                    <Text style={styles.statLabel}>({selectedItem.reviews} reviews)</Text>
                  </View>
                  <View style={[styles.stockBadge, !selectedItem.inStock && styles.outOfStock]}>
                    <Text style={[styles.stockText, !selectedItem.inStock && styles.outOfStockLabel]}>
                      {selectedItem.inStock ? 'In Stock' : 'Out of Stock'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.modalDescription}>{selectedItem.description}</Text>

                <View style={styles.disclaimerBanner}>
                  <Text style={styles.disclaimerTextModal}>
                    For educational and professional use. Verify qualifications before clinical use.
                  </Text>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <View style={styles.priceContainer}>
                <Text style={styles.priceLabel}>Price</Text>
                <View style={styles.priceRow}>
                  <Text style={styles.modalPrice}>${selectedItem.price}</Text>
                  {selectedItem.originalPrice && (
                    <Text style={styles.modalOriginalPrice}>${selectedItem.originalPrice}</Text>
                  )}
                </View>
              </View>
              <TouchableOpacity
                style={[
                  styles.buyButton,
                  !selectedItem.inStock && styles.buyButtonDisabled,
                  isInCart(selectedItem.id) && styles.inCartButton,
                ]}
                onPress={() => addToCart(selectedItem.id)}
                disabled={!selectedItem.inStock || isInCart(selectedItem.id)}
              >
                {isInCart(selectedItem.id) ? (
                  <>
                    <Check size={20} color="#FFFFFF" />
                    <Text style={styles.buyButtonText}>Added</Text>
                  </>
                ) : (
                  <>
                    <ShoppingCart size={20} color="#FFFFFF" />
                    <Text style={styles.buyButtonText}>
                      {selectedItem.inStock ? 'Add to Cart' : 'Unavailable'}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  headerSubtitle: {
    fontSize: 15,
    color: '#8E8E93',
    marginTop: 4,
  },
  cartButton: {
    position: 'relative',
    padding: 8,
  },
  cartBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1C1C1E',
  },
  categoriesContainer: {
    marginTop: 16,
    maxHeight: 44,
  },
  categoriesContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: '#007AFF',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  suppliesList: {
    padding: 16,
  },
  suppliesRow: {
    justifyContent: 'space-between',
  },
  supplyCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  imageContainer: {
    position: 'relative',
  },
  supplyImage: {
    width: '100%',
    height: 120,
    backgroundColor: '#E5E5EA',
  },
  outOfStockBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  outOfStockText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  saleBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FF3B30',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  saleText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  supplyInfo: {
    padding: 12,
  },
  supplyName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1C1C1E',
  },
  reviewsText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  supplyPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#007AFF',
  },
  originalPrice: {
    fontSize: 14,
    color: '#8E8E93',
    textDecorationLine: 'line-through',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 12,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    flex: 1,
  },
  modalImage: {
    width: '100%',
    height: 250,
    backgroundColor: '#E5E5EA',
  },
  modalInfo: {
    padding: 20,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8F4FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 12,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#007AFF',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  modalStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  statLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  stockBadge: {
    backgroundColor: '#E8F9EE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  outOfStock: {
    backgroundColor: '#FFEBE9',
  },
  stockText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#34C759',
  },
  outOfStockLabel: {
    color: '#FF3B30',
  },
  modalDescription: {
    fontSize: 16,
    lineHeight: 24,
    color: '#3C3C43',
    marginBottom: 16,
  },
  disclaimerBanner: {
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    padding: 12,
  },
  disclaimerTextModal: {
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
  },
  modalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  priceContainer: {},
  priceLabel: {
    fontSize: 12,
    color: '#8E8E93',
  },
  modalPrice: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  modalOriginalPrice: {
    fontSize: 16,
    color: '#8E8E93',
    textDecorationLine: 'line-through',
    marginLeft: 8,
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  buyButtonDisabled: {
    backgroundColor: '#E5E5EA',
  },
  inCartButton: {
    backgroundColor: '#34C759',
  },
  buyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
