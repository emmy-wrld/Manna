import { supabase } from '../supabaseClient';
import { READING_PLANS, BOOK_CHAPTER_COUNTS } from '../constants/readingPlans';

// Pure function: given where the reader currently is, work out where they
// go next. Non-shuffled, consecutive progression within a book; once a book
// is finished, move to the next book in that bracket's plan; once the whole
// plan is finished, loop back to the start so there's always a next chapter.
export function getNextPosition(bracketKey, currentBook, currentChapter) {
  const plan = READING_PLANS[bracketKey];
  if (!plan) {
    throw new Error(`No reading plan configured for age bracket "${bracketKey}"`);
  }

  const totalChapters = BOOK_CHAPTER_COUNTS[currentBook];

  // Data drift guard: if the stored book isn't one we have a chapter count
  // for, safely reset the reader to the start of their bracket's plan.
  if (!totalChapters) {
    return { book: plan[0], chapter: 1, bookComplete: false, planLooped: false };
  }

  if (currentChapter < totalChapters) {
    return {
      book: currentBook,
      chapter: currentChapter + 1,
      bookComplete: false,
      planLooped: false,
    };
  }

  // Book finished — advance to the next book in the plan, looping back
  // to the first book once the last one is completed.
  const currentIndex = plan.indexOf(currentBook);
  const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % plan.length;

  return {
    book: plan[nextIndex],
    chapter: 1,
    bookComplete: true,
    planLooped: nextIndex === 0,
  };
}

// Computes the next position and writes it back to the reader's profile.
// Call this once per completed Quiet Time session.
export async function advanceReadingProgress(userId, bracketKey, currentBook, currentChapter) {
  const next = getNextPosition(bracketKey, currentBook, currentChapter);

  const { data, error } = await supabase
    .from('profiles')
    .update({
      current_book: next.book,
      current_chapter: next.chapter,
    })
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;

  return { profile: data, ...next };
}