// Struktur data fungsional Signova v1.2 (mendukung kebutuhan arsitektur produksi & akademik secara nyata)

export interface SentenceToken {
  id: string;
  gloss: string;
  source: 'recognition' | 'manual';
  confidence?: number;
}

// 1. Doubly Linked List untuk pengelolaan token kalimat pada AI Smart Sentence Builder
class TokenNode {
  value: SentenceToken;
  prev: TokenNode | null = null;
  next: TokenNode | null = null;

  constructor(value: SentenceToken) {
    this.value = value;
  }
}

export class SentenceTokenLinkedList {
  private head: TokenNode | null = null;
  private tail: TokenNode | null = null;
  private count = 0;

  static fromArray(items: SentenceToken[]): SentenceTokenLinkedList {
    const list = new SentenceTokenLinkedList();
    for (const item of items) {
      list.append({ ...item });
    }
    return list;
  }

  append(token: SentenceToken): void {
    const node = new TokenNode(token);
    if (!this.tail) {
      this.head = node;
      this.tail = node;
    } else {
      node.prev = this.tail;
      this.tail.next = node;
      this.tail = node;
    }
    this.count++;
  }

  insertAt(index: number, token: SentenceToken): void {
    if (index <= 0 || !this.head) {
      const node = new TokenNode(token);
      node.next = this.head;
      if (this.head) this.head.prev = node;
      this.head = node;
      if (!this.tail) this.tail = node;
      this.count++;
      return;
    }
    if (index >= this.count) {
      this.append(token);
      return;
    }
    let current: TokenNode | null = this.head;
    let i = 0;
    while (current && i < index) {
      current = current.next;
      i++;
    }
    if (!current) {
      this.append(token);
      return;
    }
    const node = new TokenNode(token);
    node.prev = current.prev;
    node.next = current;
    if (current.prev) current.prev.next = node;
    current.prev = node;
    this.count++;
  }

  removeById(id: string): boolean {
    let current = this.head;
    while (current) {
      if (current.value.id === id) {
        if (current.prev) current.prev.next = current.next;
        else this.head = current.next;

        if (current.next) current.next.prev = current.prev;
        else this.tail = current.prev;

        this.count--;
        return true;
      }
      current = current.next;
    }
    return false;
  }

  updateGloss(id: string, newGloss: string): boolean {
    let current = this.head;
    while (current) {
      if (current.value.id === id) {
        current.value = {
          ...current.value,
          gloss: newGloss.trim().toUpperCase(),
          source: 'manual',
        };
        return true;
      }
      current = current.next;
    }
    return false;
  }

  move(id: string, direction: 'left' | 'right'): boolean {
    let current = this.head;
    while (current) {
      if (current.value.id === id) {
        if (direction === 'left' && current.prev) {
          const prevVal = current.prev.value;
          current.prev.value = current.value;
          current.value = prevVal;
          return true;
        }
        if (direction === 'right' && current.next) {
          const nextVal = current.next.value;
          current.next.value = current.value;
          current.value = nextVal;
          return true;
        }
        return false;
      }
      current = current.next;
    }
    return false;
  }

  toArray(): SentenceToken[] {
    const result: SentenceToken[] = [];
    let current = this.head;
    while (current) {
      result.push({ ...current.value });
      current = current.next;
    }
    return result;
  }
}

// 2. Stack untuk fitur Undo & Redo
export class HistoryStack<T> {
  private items: T[] = [];
  private maxSize: number;

  constructor(maxSize = 40) {
    this.maxSize = maxSize;
  }

  push(item: T): void {
    if (this.items.length >= this.maxSize) {
      this.items.shift();
    }
    this.items.push(item);
  }

  pop(): T | undefined {
    return this.items.pop();
  }

  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  clear(): void {
    this.items = [];
  }

  get size(): number {
    return this.items.length;
  }
}

// 3. Queue untuk antrean pengiriman pesan percakapan dan antrean pemeriksaan kontribusi
export class ProcessingQueue<T> {
  private items: T[] = [];

  enqueue(item: T): void {
    this.items.push(item);
  }

  dequeue(): T | undefined {
    return this.items.shift();
  }

  peek(): T | undefined {
    return this.items[0];
  }

  toArray(): T[] {
    return [...this.items];
  }

  get size(): number {
    return this.items.length;
  }
}

// 4. Tree + Rekursi untuk hierarki kategori Kamus BISINDO pada Signova Lens
export interface CategoryTreeNode {
  id: string;
  label: string;
  description?: string;
  children?: CategoryTreeNode[];
}

export function collectSubtreeCategoryIds(node: CategoryTreeNode): string[] {
  const ids = [node.id];
  if (node.children && node.children.length > 0) {
    for (const child of node.children) {
      ids.push(...collectSubtreeCategoryIds(child));
    }
  }
  return ids;
}

export function findCategoryNodeById(
  nodes: CategoryTreeNode[],
  targetId: string
): CategoryTreeNode | null {
  for (const node of nodes) {
    if (node.id === targetId) return node;
    if (node.children) {
      const found = findCategoryNodeById(node.children, targetId);
      if (found) return found;
    }
  }
  return null;
}

export interface FlattenedCategory {
  id: string;
  label: string;
  depth: number;
}

export function flattenCategoryTree(
  nodes: CategoryTreeNode[],
  depth = 0
): FlattenedCategory[] {
  const output: FlattenedCategory[] = [];
  for (const node of nodes) {
    output.push({ id: node.id, label: node.label, depth });
    if (node.children && node.children.length > 0) {
      output.push(...flattenCategoryTree(node.children, depth + 1));
    }
  }
  return output;
}

// 5. Graph berbobot untuk Context-Aware Recognition (membantu pengurutan kandidat tanpa memaksakan prediksi)
export class ContextRecognitionGraph {
  private contextWeights: Map<string, Map<string, number>> = new Map();
  private transitionWeights: Map<string, Map<string, number>> = new Map();

  addContextAffinity(contextId: string, gloss: string, boost: number): void {
    if (!this.contextWeights.has(contextId)) {
      this.contextWeights.set(contextId, new Map());
    }
    this.contextWeights.get(contextId)!.set(gloss, boost);
  }

  addTokenTransition(fromGloss: string, toGloss: string, boost: number): void {
    if (!this.transitionWeights.has(fromGloss)) {
      this.transitionWeights.set(fromGloss, new Map());
    }
    this.transitionWeights.get(fromGloss)!.set(toGloss, boost);
  }

  rankCandidates(
    baseCandidates: Array<{ gloss: string; baseScore: number; vocabId?: string }>,
    activeContext: string,
    lastConfirmedGloss?: string
  ): Array<{ gloss: string; adjustedScore: number; contextAssisted: boolean; vocabId?: string }> {
    const ctxMap = this.contextWeights.get(activeContext);
    const transMap = lastConfirmedGloss
      ? this.transitionWeights.get(lastConfirmedGloss)
      : undefined;

    return baseCandidates
      .map((cand) => {
        const ctxBoost = ctxMap?.get(cand.gloss) ?? 0;
        const transBoost = transMap?.get(cand.gloss) ?? 0;
        const totalBoost = ctxBoost + transBoost;
        const adjustedScore = Math.min(0.96, Number((cand.baseScore + totalBoost).toFixed(2)));
        return {
          gloss: cand.gloss,
          vocabId: cand.vocabId,
          adjustedScore,
          contextAssisted: totalBoost > 0,
        };
      })
      .sort((a, b) => b.adjustedScore - a.adjustedScore);
  }
}

export function buildNaturalIndonesianSuggestion(tokens: SentenceToken[]): string {
  if (tokens.length === 0) return '';
  const glosses = tokens.map((t) => t.gloss.trim().toUpperCase()).filter(Boolean);
  if (glosses.length === 0) return '';

  const joined = glosses.join(' ');

  const phraseRules: Record<string, string> = {
    'SAYA INGIN BELAJAR': 'Saya ingin belajar.',
    'SAYA INGIN BELAJAR BISINDO': 'Saya ingin belajar BISINDO.',
    'TERIMA KASIH BANYAK': 'Terima kasih banyak.',
    'TERIMA KASIH': 'Terima kasih.',
    'SELAMAT PAGI': 'Selamat pagi.',
    'SELAMAT PAGI SAYA PERLU BANTUAN': 'Selamat pagi, saya memerlukan bantuan.',
    'SAYA PERLU BANTUAN': 'Saya memerlukan bantuan.',
    'SAYA PERLU BANTUAN DOKTER': 'Saya memerlukan bantuan dokter.',
    'DIMANA RUANG PENDAFTARAN': 'Di mana ruang pendaftaran?',
    'MAAF BISA ULANG PELAN': 'Maaf, bisakah diulangi lebih perlahan?',
    'BERAPA HARGA TIKET': 'Berapa harga tiket ini?',
    'HALO NAMA SAYA': 'Halo, perkenalkan nama saya',
  };

  if (phraseRules[joined]) {
    return phraseRules[joined];
  }

  // Transformasi gramatikal ringan tanpa menambah maksud baru di luar token asli
  const wordMap: Record<string, string> = {
    SAYA: 'saya',
    KAMU: 'Anda',
    INGIN: 'ingin',
    MAU: 'ingin',
    BELAJAR: 'belajar',
    BISINDO: 'BISINDO',
    PERLU: 'memerlukan',
    BUTUH: 'membutuhkan',
    BANTUAN: 'bantuan',
    TOLONG: 'mohon bantuan',
    TERIMA_KASIH: 'terima kasih',
    'TERIMA KASIH': 'terima kasih',
    HALO: 'halo',
    MAAF: 'maaf',
    DOKTER: 'dokter',
    OBAT: 'obat',
    SAKIT: 'sakit',
    PENDAFTARAN: 'pendaftaran',
    TIKET: 'tiket',
    STASIUN: 'stasiun',
    KELAS: 'kelas',
    DIMANA: 'di mana',
    KAPAN: 'kapan',
    BERAPA: 'berapa',
    HARGA: 'harga',
    ULANG: 'diulangi',
    PELAN: 'lebih perlahan',
  };

  const mapped = glosses.map((g) => wordMap[g] ?? g.toLowerCase());
  const isQuestion = glosses.some((g) => ['DIMANA', 'KAPAN', 'BERAPA', 'APAKAH', 'SIAPA'].includes(g));
  const rawSentence = mapped.join(' ');
  const capitalized = rawSentence.charAt(0).toUpperCase() + rawSentence.slice(1);
  return `${capitalized}${isQuestion ? '?' : '.'}`;
}
