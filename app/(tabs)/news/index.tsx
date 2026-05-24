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
import { Search, X, Clock, MapPin, Newspaper } from 'lucide-react-native';
import { medicalNews, newsCategories, newsRegions, MedicalNewsItem } from '@/mocks/medicalNews';

const categoryColors: Record<string, string> = {
  'Medical News': '#007AFF',
  'Devices': '#34C759',
  'Research': '#AF52DE',
};

export default function NewsScreen() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [selectedArticle, setSelectedArticle] = useState<MedicalNewsItem | null>(null);

  const filteredNews = useMemo(() => {
    return medicalNews.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.summary.toLowerCase().includes(search.toLowerCase()) ||
        item.source.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesRegion =
        selectedRegion === 'All' || item.region === selectedRegion;
      return matchesSearch && matchesCategory && matchesRegion;
    });
  }, [search, selectedCategory, selectedRegion]);

  const renderNewsCard = ({ item }: { item: MedicalNewsItem }) => (
    <TouchableOpacity
      style={styles.newsCard}
      onPress={() => setSelectedArticle(item)}
      activeOpacity={0.7}
    >
      <Image source={{ uri: item.image }} style={styles.newsImage} />
      <View style={styles.newsContent}>
        <View style={styles.newsHeader}>
          <View style={[styles.categoryBadge, { backgroundColor: categoryColors[item.category] || '#8E8E93' }]}>
            <Text style={styles.categoryBadgeText}>{item.category}</Text>
          </View>
          <View style={styles.regionBadge}>
            <MapPin size={10} color="#8E8E93" />
            <Text style={styles.regionText}>{item.region}</Text>
          </View>
        </View>
        <Text style={styles.newsTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.newsSummary} numberOfLines={2}>
          {item.summary}
        </Text>
        <View style={styles.newsMeta}>
          <Text style={styles.newsSource}>{item.source}</Text>
          <View style={styles.newsTime}>
            <Clock size={12} color="#8E8E93" />
            <Text style={styles.newsTimeText}>{item.readTime}</Text>
          </View>
          <Text style={styles.newsDate}>{item.date}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Medical News</Text>
        <Text style={styles.headerSubtitle}>Global healthcare updates & breakthroughs</Text>
      </View>

      <View style={styles.searchContainer}>
        <Search size={20} color="#8E8E93" />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search news..."
          placeholderTextColor="#8E8E93"
        />
      </View>

      <View style={styles.filtersSection}>
        <Text style={styles.filterLabel}>Category</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={styles.filtersContent}
        >
          {newsCategories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.filterChip,
                selectedCategory === category && styles.filterChipActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedCategory === category && styles.filterTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.filterLabel}>Region</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={styles.filtersContent}
        >
          {newsRegions.map((region) => (
            <TouchableOpacity
              key={region}
              style={[
                styles.filterChip,
                selectedRegion === region && styles.filterChipActive,
              ]}
              onPress={() => setSelectedRegion(region)}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedRegion === region && styles.filterTextActive,
                ]}
              >
                {region}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredNews}
        renderItem={renderNewsCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.newsList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Newspaper size={48} color="#8E8E93" />
            <Text style={styles.emptyText}>No news found</Text>
          </View>
        }
      />

      <Modal
        visible={selectedArticle !== null}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedArticle(null)}
      >
        {selectedArticle && (
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => setSelectedArticle(null)}
                style={styles.closeButton}
              >
                <X size={24} color="#1C1C1E" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              <Image source={{ uri: selectedArticle.image }} style={styles.modalImage} />
              
              <View style={styles.modalInfo}>
                <View style={styles.modalBadges}>
                  <View style={[styles.categoryBadgeLarge, { backgroundColor: categoryColors[selectedArticle.category] || '#8E8E93' }]}>
                    <Text style={styles.categoryBadgeLargeText}>{selectedArticle.category}</Text>
                  </View>
                  <View style={styles.regionBadgeLarge}>
                    <MapPin size={14} color="#8E8E93" />
                    <Text style={styles.regionBadgeLargeText}>{selectedArticle.region}</Text>
                  </View>
                </View>
                
                <Text style={styles.modalTitle}>{selectedArticle.title}</Text>
                
                <View style={styles.modalMeta}>
                  <Text style={styles.modalSource}>{selectedArticle.source}</Text>
                  <Text style={styles.modalDate}>{selectedArticle.date}</Text>
                  <View style={styles.modalTime}>
                    <Clock size={14} color="#8E8E93" />
                    <Text style={styles.modalTimeText}>{selectedArticle.readTime} read</Text>
                  </View>
                </View>

                <Text style={styles.modalSummary}>{selectedArticle.summary}</Text>
                
                <View style={styles.divider} />
                
                <Text style={styles.modalBody}>{selectedArticle.content}</Text>

                <View style={styles.disclaimerBanner}>
                  <Text style={styles.disclaimerTextModal}>
                    This article is for educational purposes only. Always verify information through official medical sources and consult healthcare professionals.
                  </Text>
                </View>
              </View>
            </ScrollView>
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
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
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
  filtersSection: {
    marginTop: 12,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    paddingHorizontal: 16,
    marginBottom: 8,
    marginTop: 8,
  },
  filtersScroll: {
    maxHeight: 36,
  },
  filtersContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8E8E93',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  newsList: {
    padding: 16,
  },
  newsCard: {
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
  newsImage: {
    width: '100%',
    height: 160,
    backgroundColor: '#E5E5EA',
  },
  newsContent: {
    padding: 14,
  },
  newsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  regionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  regionText: {
    fontSize: 11,
    color: '#8E8E93',
  },
  newsTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 6,
    lineHeight: 22,
  },
  newsSummary: {
    fontSize: 14,
    color: '#3C3C43',
    lineHeight: 20,
    marginBottom: 10,
  },
  newsMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  newsSource: {
    fontSize: 12,
    fontWeight: '500',
    color: '#007AFF',
  },
  newsTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  newsTimeText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  newsDate: {
    fontSize: 12,
    color: '#8E8E93',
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
    height: 220,
    backgroundColor: '#E5E5EA',
  },
  modalInfo: {
    padding: 20,
  },
  modalBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  categoryBadgeLarge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  categoryBadgeLargeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  regionBadgeLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  regionBadgeLargeText: {
    fontSize: 13,
    color: '#8E8E93',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 12,
    lineHeight: 30,
  },
  modalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  modalSource: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  modalDate: {
    fontSize: 14,
    color: '#8E8E93',
  },
  modalTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  modalTimeText: {
    fontSize: 14,
    color: '#8E8E93',
  },
  modalSummary: {
    fontSize: 17,
    fontWeight: '500',
    color: '#1C1C1E',
    lineHeight: 24,
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E5EA',
    marginBottom: 16,
  },
  modalBody: {
    fontSize: 16,
    lineHeight: 26,
    color: '#3C3C43',
    marginBottom: 20,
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
    lineHeight: 18,
  },
});
