import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Story } from '../types';
import { format } from 'date-fns';

interface StoryCardProps {
  story: Story;
  onPress: () => void;
  onSave: () => void;
  onShare: () => void;
}

const StoryCard: React.FC<StoryCardProps> = ({
  story,
  onPress,
  onSave,
  onShare,
}) => {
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
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {story.imageUrl && (
        <Image source={{ uri: story.imageUrl }} style={styles.image} />
      )}
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={2}>
            {story.title}
          </Text>
          <View style={styles.meta}>
            <View style={[styles.nicheBadge, { backgroundColor: getNicheColor(story.niche) }]}>
              <Text style={styles.nicheText}>{story.niche}</Text>
            </View>
            <Text style={styles.date}>
              {format(new Date(story.createdAt), 'MMM d')}
            </Text>
          </View>
        </View>
        
        <Text style={styles.description} numberOfLines={3}>
          {story.content}
        </Text>
        
        <View style={styles.footer}>
          <View style={styles.hashtags}>
            {story.hashtags.slice(0, 2).map((tag, index) => (
              <Text key={index} style={styles.hashtag}>
                {tag}
              </Text>
            ))}
          </View>
          
          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionButton} onPress={onShare}>
              <Ionicons name="share" size={16} color="#6366f1" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={onSave}>
              <Ionicons 
                name={story.isSaved ? 'bookmark' : 'bookmark-outline'} 
                size={16} 
                color={story.isSaved ? '#f59e0b' : '#6c757d'} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 150,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  content: {
    padding: 15,
  },
  header: {
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 6,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nicheBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  nicheText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
    textTransform: 'uppercase',
  },
  date: {
    fontSize: 11,
    color: '#6c757d',
  },
  description: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 18,
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  hashtags: {
    flexDirection: 'row',
    flex: 1,
  },
  hashtag: {
    fontSize: 11,
    color: '#6366f1',
    marginRight: 8,
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    marginLeft: 12,
  },
});

export default StoryCard;