import { NewsItem, Niche } from '../types';

const API_KEY = 'demo'; // Using demo key for development
const BASE_URL = 'https://newsapi.org/v2';

export const niches: Niche[] = [
  { id: 'tech', name: 'Technology', icon: 'laptop', color: '#6366f1', keywords: ['tech', 'AI', 'software', 'startup'] },
  { id: 'sports', name: 'Sports', icon: 'football', color: '#10b981', keywords: ['sports', 'game', 'match', 'team'] },
  { id: 'entertainment', name: 'Entertainment', icon: 'film', color: '#f59e0b', keywords: ['movie', 'music', 'celebrity', 'show'] },
  { id: 'business', name: 'Business', icon: 'briefcase', color: '#ef4444', keywords: ['business', 'market', 'economy', 'finance'] },
  { id: 'health', name: 'Health', icon: 'heart', color: '#ec4899', keywords: ['health', 'medical', 'fitness', 'wellness'] },
  { id: 'science', name: 'Science', icon: 'flask', color: '#8b5cf6', keywords: ['science', 'research', 'study', 'discovery'] },
];

// Mock data for demonstration - in production, replace with real API calls
export const fetchTrendingNews = async (niche?: string): Promise<NewsItem[]> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const mockNews: NewsItem[] = [
    {
      title: "AI Revolution: New Breakthrough in Machine Learning",
      description: "Scientists have developed a revolutionary AI system that can learn and adapt in real-time, potentially changing how we interact with technology forever.",
      source: "TechCrunch",
      publishedAt: new Date().toISOString(),
      url: "https://example.com/ai-breakthrough",
      urlToImage: "https://picsum.photos/seed/ai-tech/400/200",
      category: "technology"
    },
    {
      title: "Championship Finals: Underdogs Take the Lead",
      description: "In an unexpected turn of events, the underdog team has secured a stunning victory in the championship finals, breaking records and hearts.",
      source: "ESPN",
      publishedAt: new Date().toISOString(),
      url: "https://example.com/sports-finals",
      urlToImage: "https://picsum.photos/seed/sports-game/400/200",
      category: "sports"
    },
    {
      title: "Blockbuster Movie Shatters Box Office Records",
      description: "The highly anticipated sequel has broken opening weekend records worldwide, becoming the fastest film to reach $1 billion in ticket sales.",
      source: "Variety",
      publishedAt: new Date().toISOString(),
      url: "https://example.com/movie-record",
      urlToImage: "https://picsum.photos/seed/movie-poster/400/200",
      category: "entertainment"
    },
    {
      title: "Stock Market Reaches All-Time High",
      description: "Markets surge to unprecedented levels as investors show renewed confidence in economic recovery and future growth prospects.",
      source: "Bloomberg",
      publishedAt: new Date().toISOString(),
      url: "https://example.com/stock-market",
      urlToImage: "https://picsum.photos/seed/stock-chart/400/200",
      category: "business"
    },
    {
      title: "New Medical Discovery Offers Hope for Millions",
      description: "Researchers have identified a breakthrough treatment that could revolutionize how we approach chronic diseases and improve quality of life.",
      source: "Medical Journal",
      publishedAt: new Date().toISOString(),
      url: "https://example.com/medical-breakthrough",
      urlToImage: "https://picsum.photos/seed/medical-research/400/200",
      category: "health"
    },
    {
      title: "Mars Colony Project Takes Major Step Forward",
      description: "Space agencies announce successful completion of critical tests for the first human settlement on Mars, bringing us closer to becoming a multi-planetary species.",
      source: "Space News",
      publishedAt: new Date().toISOString(),
      url: "https://example.com/mars-colony",
      urlToImage: "https://picsum.photos/seed/mars-colony/400/200",
      category: "science"
    },
  ];
  
  if (niche) {
    const nicheData = niches.find(n => n.id === niche);
    if (nicheData) {
      return mockNews.filter(item => 
        item.category === niche || 
        nicheData.keywords.some(keyword => 
          item.title.toLowerCase().includes(keyword.toLowerCase()) ||
          item.description.toLowerCase().includes(keyword.toLowerCase())
        )
      );
    }
  }
  
  return mockNews;
};

export const generateStoryFromNews = (newsItem: NewsItem, niche: string): Promise<any> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const templates = [
        {
          title: newsItem.title,
          content: `${newsItem.description}\n\n🔥 Breaking: ${newsItem.source}\n\nWhat are your thoughts on this? Drop a comment below! 👇\n\nFollow for more updates in ${niche}!`,
          hashtags: [`#${niche}`, '#trending', '#breaking', '#viral', '#news']
        },
        {
          title: `🚀 ${newsItem.title}`,
          content: `You won't believe what just happened!\n\n${newsItem.description}\n\n📊 Source: ${newsItem.source}\n\nTag someone who needs to see this! 👥`,
          hashtags: [`#${niche}news`, '#update', '#mustsee', '#share']
        },
        {
          title: `💡 ${newsItem.title}`,
          content: `Here's what you need to know:\n\n${newsItem.description}\n\n💬 What's your take? Let's discuss!\n\n📱 Save this post for later!`,
          hashtags: [`#${niche}`, '#insight', '#discussion', '#learn']
        }
      ];
      
      const selectedTemplate = templates[Math.floor(Math.random() * templates.length)];
      
      resolve({
        ...selectedTemplate,
        niche,
        source: newsItem.source,
        imageUrl: newsItem.urlToImage
      });
    }, 800);
  });
};