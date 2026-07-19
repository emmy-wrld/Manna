// Maps age brackets + current book/chapter to a fetchable scripture payload.
// Swap BASE_URL for your chosen Bible API (e.g. bible-api.com, YouVersion, or a self-hosted KJV/NIV dataset).

const BASE_URL = 'https://bible-api.com';

export async function fetchPassage(book, chapter) {
  const query = encodeURIComponent(`${book} ${chapter}`);
  const response = await fetch(`${BASE_URL}/${query}`);

  if (!response.ok) {
    throw new Error(`Failed to fetch ${book} ${chapter}`);
  }

  const data = await response.json();

  return {
    reference: data.reference,
    verses: data.verses.map((v) => ({
      verseNumber: v.verse,
      text: v.text.trim(),
    })),
  };
}

// Advances the reader's position by one chapter, non-shuffled, sequential.
export function getNextChapter(currentBook, currentChapter, bookChapterCounts) {
  const totalChapters = bookChapterCounts[currentBook];

  if (currentChapter < totalChapters) {
    return { book: currentBook, chapter: currentChapter + 1 };
  }

  // Chapter list exhausted for this book — caller should supply the next
  // book in the age bracket's reading plan.
  return { book: null, chapter: null, bookComplete: true };
}