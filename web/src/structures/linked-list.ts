export interface SentenceToken {
  id: string;
  gloss: string;
  source: 'recognition' | 'manual';
  confidence?: number;
}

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

  get size(): number {
    return this.count;
  }

  append(token: SentenceToken): void {
    const node = new TokenNode({ ...token });
    if (!this.tail) {
      this.head = node;
      this.tail = node;
    } else {
      node.prev = this.tail;
      this.tail.next = node;
      this.tail = node;
    }
    this.count += 1;
  }

  insertAt(index: number, token: SentenceToken): void {
    if (index <= 0 || !this.head) {
      const node = new TokenNode({ ...token });
      node.next = this.head;
      if (this.head) this.head.prev = node;
      this.head = node;
      if (!this.tail) this.tail = node;
      this.count += 1;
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
      i += 1;
    }
    if (!current) {
      this.append(token);
      return;
    }
    const node = new TokenNode({ ...token });
    node.prev = current.prev;
    node.next = current;
    if (current.prev) current.prev.next = node;
    current.prev = node;
    this.count += 1;
  }

  removeById(id: string): boolean {
    let current = this.head;
    while (current) {
      if (current.value.id === id) {
        if (current.prev) current.prev.next = current.next;
        else this.head = current.next;

        if (current.next) current.next.prev = current.prev;
        else this.tail = current.prev;

        this.count -= 1;
        return true;
      }
      current = current.next;
    }
    return false;
  }

  updateGloss(id: string, newGloss: string): boolean {
    const cleaned = newGloss.trim().toUpperCase();
    if (!cleaned) return false;
    let current = this.head;
    while (current) {
      if (current.value.id === id) {
        current.value = {
          ...current.value,
          gloss: cleaned,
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
