export class BookService {
  async searchBooks(query: string) {
    if (!query || query.trim() === "") {
      throw new Error("Search query is required");
    }

    try {
      const apiKey = process.env.GOOGLE_API_KEY;
      const baseUrl = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}`;
      const url = apiKey ? `${baseUrl}&key=${apiKey}` : baseUrl;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Google Books API returned status ${response.status}`);
      }

      const data = await response.json();

      // Formata a resposta antes de enviar ao frontend para manter limpo
      const items = (data.items || []).map((item: any) => ({
        id: item.id,
        title: item.volumeInfo?.title || "Unknown Title",
        authors: item.volumeInfo?.authors || ["Unknown Author"],
        description: item.volumeInfo?.description || "",
        pageCount: item.volumeInfo?.pageCount || 0,
        thumbnail: item.volumeInfo?.imageLinks?.thumbnail || null,
        publishedDate: item.volumeInfo?.publishedDate || null,
      }));

      return items;
    } catch (error) {
      throw new Error(`Failed to fetch books: ${(error as Error).message}`);
    }
  }

  async getBookDetails(bookId: string) {
    if (!bookId) {
      throw new Error("Book ID is required");
    }

    try {
      const apiKey = process.env.GOOGLE_API_KEY;
      const baseUrl = `https://www.googleapis.com/books/v1/volumes/${encodeURIComponent(bookId)}`;
      const url = apiKey ? `${baseUrl}?key=${apiKey}` : baseUrl;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Google Books API returned status ${response.status}`);
      }

      const data = await response.json();

      return {
        id: data.id,
        title: data.volumeInfo?.title || "Unknown Title",
        authors: data.volumeInfo?.authors || ["Unknown Author"],
        description: data.volumeInfo?.description || "",
        pageCount: data.volumeInfo?.pageCount || 0,
        thumbnail: data.volumeInfo?.imageLinks?.thumbnail || null,
        publishedDate: data.volumeInfo?.publishedDate || null,
        publisher: data.volumeInfo?.publisher || null,
      };
    } catch (error) {
      throw new Error(
        `Failed to fetch book details: ${(error as Error).message}`,
      );
    }
  }
}
