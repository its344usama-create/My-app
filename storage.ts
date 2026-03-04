import AsyncStorage from '@react-native-async-storage/async-storage';
import { Story } from '../types';

const STORIES_KEY = '@stories';

export const saveStory = async (story: Story): Promise<void> => {
  try {
    const existingStories = await getStories();
    const updatedStories = [story, ...existingStories];
    await AsyncStorage.setItem(STORIES_KEY, JSON.stringify(updatedStories));
  } catch (error) {
    console.error('Error saving story:', error);
  }
};

export const getStories = async (): Promise<Story[]> => {
  try {
    const stories = await AsyncStorage.getItem(STORIES_KEY);
    return stories ? JSON.parse(stories) : [];
  } catch (error) {
    console.error('Error getting stories:', error);
    return [];
  }
};

export const deleteStory = async (storyId: string): Promise<void> => {
  try {
    const existingStories = await getStories();
    const updatedStories = existingStories.filter(story => story.id !== storyId);
    await AsyncStorage.setItem(STORIES_KEY, JSON.stringify(updatedStories));
  } catch (error) {
    console.error('Error deleting story:', error);
  }
};

export const toggleSaveStory = async (story: Story): Promise<void> => {
  try {
    const existingStories = await getStories();
    const storyIndex = existingStories.findIndex(s => s.id === story.id);
    
    if (storyIndex >= 0) {
      existingStories[storyIndex].isSaved = !existingStories[storyIndex].isSaved;
      if (!existingStories[storyIndex].isSaved) {
        await deleteStory(story.id);
      } else {
        await AsyncStorage.setItem(STORIES_KEY, JSON.stringify(existingStories));
      }
    } else {
      story.isSaved = true;
      await saveStory(story);
    }
  } catch (error) {
    console.error('Error toggling save story:', error);
  }
};