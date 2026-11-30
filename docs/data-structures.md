# Dokumentasi Struktur Data & Algoritma Signova

Seluruh struktur data dan algoritma inti diimplementasikan mandiri di `web/src/structures/` serta `web/src/algorithms/`, digunakan langsung oleh fitur Signova, dan diuji melalui Vitest (`web/tests/structures-and-algorithms.test.ts`).

## Ringkasan Kompleksitas

| Modul | Struktur / Algoritma | Lokasi Berkas | Kompleksitas Waktu | Kompleksitas Ruang | Peran di Produk |
|---|---|---|---|---|---|
| `HistoryStack` | Stack (LIFO) | `web/src/structures/stack.ts` | `push` / `pop` / `peek`: $O(1)$ amortized | $O(k)$ ($k$ kapasitas maksimum) | Undo dan Redo penyusun kalimat pada Communicate |
| `ProcessingQueue` | Queue (FIFO, head compaction) | `web/src/structures/queue.ts` | `enqueue` / `dequeue` / `peek`: $O(1)$ amortized | $O(n)$ | Penyangga antrean pengiriman pesan dan pemeriksaan |
| `SentenceTokenLinkedList` | Doubly Linked List | `web/src/structures/linked-list.ts` | `append`: $O(1)$, `insertAt` / `removeById` / `move`: $O(n)$ | $O(n)$ | Menyusun, mengedit, menyisipkan, dan menggeser token kalimat |
| `buildCategoryTree` & Traversal | Tree + Rekursi (DFS) | `web/src/structures/tree.ts`, `web/src/algorithms/recursive-traversal.ts` | `buildCategoryTree`: $O(V)$, traversal subtree/path: $O(V)$ | $O(V)$ ($h$ kedalaman rekursi) | Penyaringan hierarki kategori kamus Signova Lens |
| `ContextRecognitionGraph` | Weighted Directed Graph | `web/src/structures/graph.ts`, `web/src/algorithms/context-ranking.ts` | `rankCandidates`: $O(C \log C)$ ($C$ jumlah kandidat) | $O(V + E)$ | Pengurutan kandidat berdasarkan konteks situasi dan transisi gloss |
| `computeDTWDistance` | Dynamic Time Warping (Sakoe-Chiba band) | `web/src/algorithms/dynamic-time-warping.ts` | $O(N \cdot w)$ atau $O(N \cdot M)$ | $O(N \cdot M)$ | Membandingkan urutan gerakan latihan Coach dengan referensi |
| `cosineSimilarity` | Cosine Similarity + Top-k | `web/src/algorithms/cosine-similarity.ts` | $O(K \cdot d + K \log K)$ | $O(K)$ | Pencarian kandidat visual terdekat pada Signova Lens |
| `calculateNextReview` | Spaced Repetition (SM-2 adaptif) | `web/src/algorithms/spaced-repetition.ts` | $O(1)$ per item | $O(1)$ | Menentukan interval pengulangan tanpa menghukum kendala pelacakan |

## Alur Pemakaian dalam Aplikasi

```mermaid
flowchart TD
  Cam["Kandidat Pengenalan"] --> Graph["ContextRecognitionGraph (context-ranking.ts)"]
  Graph --> DLL["SentenceTokenLinkedList (linked-list.ts)"]
  DLL <--> Stack["HistoryStack Undo/Redo (stack.ts)"]
  DLL --> Queue["ProcessingQueue Pengiriman Pesan (queue.ts)"]
  Dict["Kategori Kamus Lens"] --> Tree["CategoryTreeNode + Rekursi DFS (tree.ts / recursive-traversal.ts)"]
```

## Detail Implementasi Kunci

1. **Sentence Builder (`stack.ts` + `linked-list.ts`)**: Setiap perubahan token (`append`, `insertAt`, `removeById`, `move`, `updateGloss`) mendorong salinan snapshot token ke `undoStack` berkapasitas 40 langkah dan mengosongkan `redoStack`, sehingga penutur tetap memiliki kendali penuh atas susunan kalimat.
2. **Context Graph (`graph.ts` + `context-ranking.ts`)**: Menggunakan bobot konteks situasi dan bobot transisi antar-gloss sebagai penyesuaian lunak (*soft reranking*) tanpa menutupi atau menghilangkan kandidat asli berkeyakinan tinggi dari model.
3. **Adaptive Spaced Repetition (`spaced-repetition.ts`)**: Membedakan kegagalan akibat kualitas pelacakan kamera (`trackingQuality = 'poor'`) agar tidak menurunkan interval pengulangan pembelajar secara tidak adil.
