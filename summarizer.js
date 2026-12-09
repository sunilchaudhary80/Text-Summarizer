// summarizer.js
// Extractive summarization: score every sentence by word frequency
// (stop words removed) and keep the best ones in their original order.

const STOP_WORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "also", "am", "an",
  "and", "any", "are", "as", "at", "be", "because", "been", "before", "being",
  "below", "between", "both", "but", "by", "can", "could", "did", "do", "does",
  "doing", "down", "during", "each", "few", "for", "from", "further", "had",
  "has", "have", "having", "he", "her", "here", "hers", "herself", "him",
  "himself", "his", "how", "i", "if", "in", "into", "is", "it", "its", "itself",
  "just", "me", "more", "most", "my", "myself", "no", "nor", "not", "now", "of",
  "off", "on", "once", "only", "or", "other", "our", "ours", "ourselves", "out",
  "over", "own", "same", "she", "should", "so", "some", "such", "than", "that",
  "the", "their", "theirs", "them", "themselves", "then", "there", "these",
  "they", "this", "those", "through", "to", "too", "under", "until", "up",
  "very", "was", "we", "were", "what", "when", "where", "which", "while", "who",
  "whom", "why", "will", "with", "would", "you", "your", "yours", "yourself",
  "yourselves", "may", "might", "must", "shall", "said", "says", "one", "two",
  "like", "get", "got", "many", "much", "us", "even", "still", "however"
]);

// How much of the text we keep for each length option.
const LENGTH_RATIO = { short: 0.2, medium: 0.35, long: 0.5 };

function splitSentences(text) {
  // Normalise whitespace, then split after . ! ? (also the Hindi danda "।")
  const cleaned = text.replace(/\s+/g, " ").trim();
  const matches = cleaned.match(/[^.!?।]+[.!?।]+(\s|$)|[^.!?।]+$/g) || [];
  return matches.map(s => s.trim()).filter(s => s.length > 0);
}

function tokenize(sentence) {
  return (sentence.toLowerCase().match(/[\p{L}\p{N}']+/gu) || []).filter(
    w => w.length > 2 && !STOP_WORDS.has(w)
  );
}

function summarize(text, length = "medium") {
  const sentences = splitSentences(text);

  // Very short input: nothing to summarize.
  if (sentences.length <= 2) {
    return { summary: sentences.join(" "), sentenceCount: sentences.length, selectedCount: sentences.length };
  }

  // 1. Word frequencies across the whole text
  const freq = {};
  for (const s of sentences) {
    for (const w of tokenize(s)) freq[w] = (freq[w] || 0) + 1;
  }
  const maxFreq = Math.max(1, ...Object.values(freq));

  // 2. Score each sentence (average normalised frequency of its words)
  const scored = sentences.map((sentence, index) => {
    const words = tokenize(sentence);
    let score = 0;
    for (const w of words) score += freq[w] / maxFreq;
    score = words.length ? score / words.length : 0;
    // Small bonus for the first sentence (usually introduces the topic)
    if (index === 0) score *= 1.15;
    return { sentence, index, score };
  });

  // 3. Pick the top N sentences
  const ratio = LENGTH_RATIO[length] || LENGTH_RATIO.medium;
  const count = Math.min(sentences.length, Math.max(1, Math.round(sentences.length * ratio)));

  const top = [...scored].sort((a, b) => b.score - a.score).slice(0, count);

  // 4. Restore the original order so the summary reads naturally
  top.sort((a, b) => a.index - b.index);

  return {
    summary: top.map(s => s.sentence).join(" "),
    sentenceCount: sentences.length,
    selectedCount: top.length
  };
}

module.exports = { summarize };
