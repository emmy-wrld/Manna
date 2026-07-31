// The ordered, non-shuffled book sequence each age bracket works through.
// 19-30 and 31-50 share a plan, as do 51-60 and 61-120, per the PRD.
export const READING_PLANS = {
  '6-12': ['Mark', 'Ruth', 'Jonah', 'Proverbs'],
  '13-18': ['Matthew', 'Galatians', 'James', 'Ecclesiastes'],
  '19-30': ['Romans', 'John', 'Ephesians', 'Genesis'],
  '31-50': ['Romans', 'John', 'Ephesians', 'Genesis'],
  '51-60': ['Psalms', 'Isaiah', 'Revelation'],
  '61-120': ['Psalms', 'Isaiah', 'Revelation'],
};

// Standard chapter counts for every book referenced above, used to know
// when a book is finished and it's time to move to the next one.
export const BOOK_CHAPTER_COUNTS = {
  Mark: 16,
  Ruth: 4,
  Jonah: 4,
  Proverbs: 31,
  Matthew: 28,
  Galatians: 6,
  James: 5,
  Ecclesiastes: 12,
  Romans: 16,
  John: 21,
  Ephesians: 6,
  Genesis: 50,
  Psalms: 150,
  Isaiah: 66,
  Revelation: 22,
};