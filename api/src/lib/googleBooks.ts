const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;

export async function fetchGoogleBooks(query: string) {
  const baseUrl = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}`;
  const url = GOOGLE_API_KEY ? `${baseUrl}&key=${GOOGLE_API_KEY}` : baseUrl;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Google Books API returned status ${response.status}`);
  }

  return response.json();
}

export async function fetchGoogleBookDetails(bookId: string) {
  const baseUrl = `https://www.googleapis.com/books/v1/volumes/${encodeURIComponent(bookId)}`;
  const url = GOOGLE_API_KEY ? `${baseUrl}?key=${GOOGLE_API_KEY}` : baseUrl;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Google Books API returned status ${response.status}`);
  }

  return response.json();
}
