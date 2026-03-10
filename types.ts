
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
  pdfUrl?: string;
  pdfData?: string; // base64
  progress?: number; // 0-100
  currentPage?: number;
  totalPages?: number;
  notes?: string;
  collectionId?: string;
}

export interface Collection {
  id: string;
  name: string;
  description: string;
  bookIds: string[];
}

export interface User {
  username: string;
  password?: string;
  email?: string;
  profilePicture?: string; // base64
  library: Book[];
  collections?: Collection[];
}

export type ViewType = 'Library' | 'Add' | 'Search' | 'Stats' | 'Insights' | 'Discovery' | 'Collections' | 'Profile';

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
  ia?: string[];
  ebook_access?: string;
}
