import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Share,
  RefreshControl,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Story } from '../types';
import { getStories, deleteStory } from '../utils/storage';
import { LinearGradient } from 'expo-linear-gradient';
import { format } from 'date-fns';
import * as Sharing from 'expo-sharing';

type SavedScreenNavigationProp = NativeStackNavigationProp<any, any>;

const SavedScreen = () => {
  const [stories, setStories] = useState<Story[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation<SavedScreenNavigationProp>();

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = async () => {
    try {
      const savedStories = await getStories();
      setStories(savedStories);
    } catch (error) {
      console.error('Error loading stories:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadStories();
  };

  const handleDelete = (storyId: string) => {
    Alert.alert(
      'Delete Story',
      'Are you sure you want to delete this story?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteStory(storyId);
              loadStories();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete story.');
            }
          },
        },
      ]
    );
  };

  const handleShare = async (story: Story) => {
    const shareContent = `${story.title}\n\n${story.content}\n\n${story.hashtags.join(' ')}`;
    
    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(shareContent);
      } else {
        await Share.share({
          message: shareContent,
          title: story.title,
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to share story.');
    }
  };

  const renderStoryItem = ({ item }: { item: Story }) => (
    <TouchableOpacity style={styles.storyItem}>
      {item.imageUrl && (
        <Image source={{ uri: item.imageUrl }} style={styles.storyImage} />
      )}
      <View style={styles.storyContent}>
        <View style={styles.storyHeader}>
          <Text style={styles.storyTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <View style={styles.storyMeta}>
            <View style={[styles.nicheBadge, { backgroundColor: getNicheColor(item.niche) }]}>
              <Text style={styles.nicheText}>{item.niche}</Text>
            </View>
            <Text style={styles.storyDate}>
              {format(new Date(item.createdAt), 'MMM d, yyyy')}
            </Text>
          </View>
        </View>
        
        <Text style={styles.storyContentText} numberOfLines={3}>
          {item.content}
        </Text>
        
        <View style={styles.hashtagContainer}>
          {item.hashtags.slice(0, 3).map((tag, index) => (
            <Text key={index} style={styles.hashtag}>
              {tag}
            </Text>
          ))}
          {item.hashtags.length > 3 && (
            <Text style={styles.hashtag}>+{item.hashtags.length - 3}</Text>
          )}
        </View>
        
        <View style={styles.storyActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleShare(item)}
          >
            <Ionicons name="share" size={18} color="#6366f1" />
            <Text style={styles.actionText}>Share</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDelete(item.id)}
          >
            <Ionicons name="trash" size={18} color="#ef4444" />
            <Text style={[styles.actionText, { color: '#ef4444' }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const getNicheColor = (niche: string): string => {
    const colors: { [key: string]: string } = {
      tech: '#6366f1',
      sports: '#10b981',
      entertainment: '#f59e0b',
      business: '#ef4444',
      health: '#ec4899',
      science: '#8b5cf6',
    };
    return colors[niche] || '#6c757d';
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#6366f1', '#8b5cf6']}
        style={styles.header}
      >
        <View>
          <Text style={styles.headerTitle}>Saved Stories</Text>
          <Text style={styles.headerSubtitle}>{stories.length} stories saved</Text>
        </View>
      </LinearGradient>

      {stories.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="bookmark" size={64} color="#6c757d" />
          <Text style={styles.emptyText}>No saved stories</Text>
          <Text style={styles.emptySubtext}>
            Generate and save stories from trending topics
          </Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.createButtonText}>Create Story</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={stories}
          renderItem={renderStoryItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.storiesList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          showsVerticalScrollIndicator={false}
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
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  storiesList: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  storyItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  storyImage: {
    width: '100%',
    height: 180,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  storyContent: {
    padding: 15,
  },
  storyHeader: {
    marginBottom: 10,
  },
  storyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 8,
  },
  storyMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nicheBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  nicheText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
    textTransform: 'uppercase',
  },
  storyDate: {
    fontSize: 12,
    color: '#6c757d',
  },
  storyContentText: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 20,
    marginBottom: 10,
  },
  hashtagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  hashtag: {
    fontSize: 12,
    color: '#6366f1',
    marginRight: 8,
    marginBottom: 4,
  },
  storyActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
    color: '#6366f1',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212529',
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 30,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366f1',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default SavedScreen;