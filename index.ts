export interface Story {
  id: string;
  title: string;
  content: string;
  hashtags: string[];
  niche: string;
  source: string;
  createdAt: Date;
  isSaved: boolean;
  imageUrl?: string;
}

export interface Niche {
  id: string;
  name: string;
  icon: string;
  color: string;
  keywords: string[];
}

export interface NewsItem {
  title: string;
  description: string;
  source: string;
  publishedAt: string;
  url: string;
  urlToImage?: string;
  category?: string;
}

export interface GeneratedStory {
  title: string;
  content: string;
  hashtags: string[];
  niche: string;
  source: string;
  imageUrl?: string;
}