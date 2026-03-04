import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Share,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { NewsItem, GeneratedStory, Story } from '../types';
import { generateStoryFromNews, niches } from '../utils/api';
import { saveStory } from '../utils/storage';
import { LinearGradient } from 'expo-linear-gradient';
import * as Sharing from 'expo-sharing';

type GenerateScreenRouteProp = RouteProp<any, 'Generate'>;
type GenerateScreenNavigationProp = NativeStackNavigationProp<any, any>;

interface Params {
  newsItem?: NewsItem;
  niche?: string;
}

const GenerateScreen = () => {
  const route = useRoute<GenerateScreenRouteProp>();
  const navigation = useNavigation<GenerateScreenNavigationProp>();
  const { newsItem, niche } = (route.params as Params) || {};
  
  const [generatedStory, setGeneratedStory] = useState<GeneratedStory | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedNiche, setSelectedNiche] = useState(niche || 'tech');
  const [customTitle, setCustomTitle] = useState('');
  const [customContent, setCustomContent] = useState('');
  const [customHashtags, setCustomHashtags] = useState('');

  useEffect(() => {
    if (newsItem) {
      generateStory();
    }
  }, [newsItem, selectedNiche]);

  const generateStory = async () => {
    if (!newsItem) return;
    
    setLoading(true);
    try {
      const story = await generateStoryFromNews(newsItem, selectedNiche);
      setGeneratedStory(story);
      setCustomTitle(story.title);
      setCustomContent(story.content);
      setCustomHashtags(story.hashtags.join(' '));
    } catch (error) {
      Alert.alert('Error', 'Failed to generate story. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!customTitle.trim() || !customContent.trim()) {
      Alert.alert('Error', 'Please fill in both title and content.');
      return;
    }

    const story: Story = {
      id: Date.now().toString(),
      title: customTitle.trim(),
      content: customContent.trim(),
      hashtags: customHashtags.split(' ').filter(tag => tag.trim()),
      niche: selectedNiche,
      source: newsItem?.source || 'Custom',
      createdAt: new Date(),
      isSaved: true,
      imageUrl: generatedStory?.imageUrl,
    };

    try {
      await saveStory(story);
      Alert.alert('Success', 'Story saved successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('Saved') }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save story.');
    }
  };

  const handleShare = async () => {
    if (!customTitle.trim() || !customContent.trim()) {
      Alert.alert('Error', 'Please generate a story first.');
      return;
    }

    const shareContent = `${customTitle}\n\n${customContent}\n\n${customHashtags}`;
    
    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(shareContent);
      } else {
        await Share.share({
          message: shareContent,
          title: customTitle,
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to share story.');
    }
  };

  const regenerateStory = () => {
    generateStory();
  };

  if (!newsItem) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Story</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text" size={64} color="#6c757d" />
          <Text style={styles.emptyText}>No news item selected</Text>
          <Text style={styles.emptySubtext}>Go back and select a news item to generate a story</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient colors={['#6366f1', '#8b5cf6']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Generate Story</Text>
        <TouchableOpacity onPress={regenerateStory} disabled={loading}>
          <Ionicons name="refresh" size={24} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.sourceInfo}>
          <Text style={styles.sourceLabel}>Source</Text>
          <Text style={styles.sourceTitle}>{newsItem.title}</Text>
          <Text style={styles.sourceDescription}>{newsItem.description}</Text>
        </View>

        <View style={styles.nicheSelector}>
          <Text style={styles.sectionTitle}>Select Niche</Text>
          <View style={styles.nicheContainer}>
            {niches.map((n) => (
              <TouchableOpacity
                key={n.id}
                style={[
                  styles.nicheOption,
                  selectedNiche === n.id && { backgroundColor: n.color },
                ]}
                onPress={() => setSelectedNiche(n.id)}
              >
                <Ionicons
                  name={n.icon as any}
                  size={16}
                  color={selectedNiche === n.id ? '#fff' : '#666'}
                />
                <Text
                  style={[
                    styles.nicheOptionText,
                    selectedNiche === n.id && { color: '#fff' },
                  ]}
                >
                  {n.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6366f1" />
            <Text style={styles.loadingText}>Generating your story...</Text>
          </View>
        ) : generatedStory ? (
          <View style={styles.storyContainer}>
            <Text style={styles.sectionTitle}>Generated Story</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Title</Text>
              <TextInput
                style={styles.textInput}
                value={customTitle}
                onChangeText={setCustomTitle}
                placeholder="Enter story title"
                multiline
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Content</Text>
              <TextInput
                style={[styles.textInput, styles.contentInput]}
                value={customContent}
                onChangeText={setCustomContent}
                placeholder="Enter story content"
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Hashtags</Text>
              <TextInput
                style={styles.textInput}
                value={customHashtags}
                onChangeText={setCustomHashtags}
                placeholder="Enter hashtags separated by spaces"
              />
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Ionicons name="bookmark" size={20} color="#fff" />
                <Text style={styles.buttonText}>Save Story</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
                <Ionicons name="share" size={20} color="#fff" />
                <Text style={styles.buttonText}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sourceInfo: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
  sourceLabel: {
    fontSize: 12,
    color: '#6c757d',
    fontWeight: '600',
    marginBottom: 8,
  },
  sourceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 8,
  },
  sourceDescription: {
    fontSize: 14,
    color: '#6c757d',
    lineHeight: 20,
  },
  nicheSelector: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 12,
  },
  nicheContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  nicheOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f3f5',
  },
  nicheOptionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginLeft: 6,
  },
  storyContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#212529',
    backgroundColor: '#fff',
  },
  contentInput: {
    height: 120,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10b981',
    paddingVertical: 14,
    borderRadius: 8,
  },
  shareButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6c757d',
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
  backButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default GenerateScreen;