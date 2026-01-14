
import { DiscoveryBook } from "../types";

export const searchOpenLibrary = async (query: string, type: 'Title' | 'Author' | 'Subject'): Promise<DiscoveryBook[]> => {
  let url = "";
  const encodedQuery = encodeURIComponent(query);
  
  switch (type) {
    case 'Title':
      url = `https://openlibrary.org/search.json?title=${encodedQuery}`;
      break;
    case 'Author':
      url = `https://openlibrary.org/search.json?author=${encodedQuery}`;
      break;
    case 'Subject':
      url = `https://openlibrary.org/search.json?subject=${encodedQuery}`;
      break;
  }

  try {
    const response = await fetch(url);
    const data = await response.json();
    return data.docs || [];
  } catch (error) {
    console.error("Open Library Error:", error);
    return [];
  }
};
