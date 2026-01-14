
export interface Book {
  id: string;
  title: string;
  author: string;
  publicationYear: number;
  genre: string;
  readStatus: 'Read' | 'Unread';
  addedDate: string;
  aiInsight?: string;
  coverId?: string;
}

export interface User {
  username: string;
  library: Book[];
}

export type ViewType = 'Library' | 'Add' | 'Search' | 'Stats' | 'Insights' | 'Discovery';

export interface ChatMessage {
  role: 'user' | 'ai';
  content: string;
}

export interface DiscoveryBook {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  subject?: string[];
  cover_i?: number;
}
