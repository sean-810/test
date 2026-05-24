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
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Play, ExternalLink, Eye } from 'lucide-react-native';
import { healthcareVideos, videoPlatforms, videoCategories, HealthcareVideo } from '@/mocks/healthcareVideos';

const platformColors: Record<string, string> = {
  Instagram: '#E1306C',
  YouTube: '#FF0000',
  TikTok: '#000000',
  Facebook: '#1877F2',
  Twitter: '#1DA1F2',
};

export default function VideosScreen() {
  const [search, setSearch] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredVideos = useMemo(() => {
    return healthcareVideos.filter((video) => {
      const matchesSearch =
        video.title.toLowerCase().includes(search.toLowerCase()) ||
        video.creator.toLowerCase().includes(search.toLowerCase()) ||
        video.description.toLowerCase().includes(search.toLowerCase());
      const matchesPlatform =
        selectedPlatform === 'All' || video.platform === selectedPlatform;
      const matchesCategory =
        selectedCategory === 'All' || video.category === selectedCategory;
      return matchesSearch && matchesPlatform && matchesCategory;
    });
  }, [search, selectedPlatform, selectedCategory]);

  const openVideo = (url: string) => {
    Linking.openURL(url).catch((err) => console.log('Error opening URL:', err));
  };

  const renderVideoCard = ({ item }: { item: HealthcareVideo }) => (
    <TouchableOpacity
      style={styles.videoCard}
      onPress={() => openVideo(item.url)}
      activeOpacity={0.7}
    >
      <View style={styles.thumbnailContainer}>
        <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
        <View style={styles.playOverlay}>
          <View style={styles.playButton}>
            <Play size={20} color="#FFFFFF" fill="#FFFFFF" />
          </View>
        </View>
        <View style={[styles.platformBadge, { backgroundColor: platformColors[item.platform] }]}>
          <Text style={styles.platformText}>{item.platform}</Text>
        </View>
      </View>
      <View style={styles.videoInfo}>
        <Text style={styles.videoTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.videoCreator}>{item.creator}</Text>
        <View style={styles.videoMeta}>
          <View style={styles.viewsContainer}>
            <Eye size={12} color="#8E8E93" />
            <Text style={styles.viewsText}>{item.views}</Text>
          </View>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryTagText}>{item.category}</Text>
          </View>
        </View>
      </View>
      <ExternalLink size={16} color="#8E8E93" style={styles.externalIcon} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Medical Videos</Text>
        <Text style={styles.headerSubtitle}>Learn from healthcare creators worldwide</Text>
      </View>

      <View style={styles.searchContainer}>
        <Search size={20} color="#8E8E93" />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search videos or creators..."
          placeholderTextColor="#8E8E93"
        />
      </View>

      <View style={styles.filtersSection}>
        <Text style={styles.filterLabel}>Platform</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={styles.filtersContent}
        >
          {videoPlatforms.map((platform) => (
            <TouchableOpacity
              key={platform}
              style={[
                styles.filterChip,
                selectedPlatform === platform && styles.filterChipActive,
              ]}
              onPress={() => setSelectedPlatform(platform)}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedPlatform === platform && styles.filterTextActive,
                ]}
              >
                {platform}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.filterLabel}>Category</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={styles.filtersContent}
        >
          {videoCategories.map((category) => (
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
      </View>

      <View style={styles.disclaimerBanner}>
        <Text style={styles.disclaimerText}>
          Educational content only - Always verify with healthcare professionals
        </Text>
      </View>

      <FlatList
        data={filteredVideos}
        renderItem={renderVideoCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.videosList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Play size={48} color="#8E8E93" />
            <Text style={styles.emptyText}>No videos found</Text>
          </View>
        }
      />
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
  disclaimerBanner: {
    backgroundColor: '#F2F2F7',
    marginHorizontal: 16,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  disclaimerText: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  videosList: {
    padding: 16,
  },
  videoCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  thumbnailContainer: {
    position: 'relative',
    width: 120,
    height: 90,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E5E5EA',
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  platformBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  platformText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  videoInfo: {
    flex: 1,
    padding: 10,
    justifyContent: 'center',
  },
  videoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  videoCreator: {
    fontSize: 12,
    color: '#007AFF',
    marginBottom: 6,
  },
  videoMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  viewsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewsText: {
    fontSize: 11,
    color: '#8E8E93',
  },
  categoryTag: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryTagText: {
    fontSize: 10,
    color: '#8E8E93',
  },
  externalIcon: {
    position: 'absolute',
    top: 10,
    right: 10,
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
});
