/**
 * BM25 keyword search — the documented fallback used when no embedding index or no
 * embedding API access is available. It is a lexical search, not a vector search.
 */
const STOPWORDS = new Set(
  (
    "a an the and or of to in on for with is are be do does did you your we our i me my it its this that these those " +
    "what which who how when where why can could would should will there have has had any some about from at by as " +
    "le la les un une des de du et ou en au aux pour avec est sont vous votre vos nous notre je moi mon ma mes il elle " +
    "ce cet cette ces quel quelle quels quelles qui que quoi comment quand ou pourquoi peut peux pouvez y a sur dans pas ne"
  ).split(" "),
);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map((t) => (t.length > 4 && t.endsWith("s") ? t.slice(0, -1) : t));
}

export function bm25Scores(query: string, docs: string[], k1 = 1.4, b = 0.75): number[] {
  const qTerms = [...new Set(tokenize(query))];
  const tokenized = docs.map(tokenize);
  const avgLen = tokenized.reduce((s, d) => s + d.length, 0) / Math.max(tokenized.length, 1);
  const df = new Map<string, number>();
  for (const doc of tokenized) for (const t of new Set(doc)) df.set(t, (df.get(t) ?? 0) + 1);
  const n = docs.length;

  return tokenized.map((doc) => {
    const tf = new Map<string, number>();
    for (const t of doc) tf.set(t, (tf.get(t) ?? 0) + 1);
    let score = 0;
    for (const term of qTerms) {
      const f = tf.get(term);
      if (!f) continue;
      const idf = Math.log(1 + (n - (df.get(term) ?? 0) + 0.5) / ((df.get(term) ?? 0) + 0.5));
      score += (idf * f * (k1 + 1)) / (f + k1 * (1 - b + (b * doc.length) / avgLen));
    }
    return score;
  });
}
