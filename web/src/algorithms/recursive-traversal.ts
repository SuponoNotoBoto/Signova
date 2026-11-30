import type { CategoryTreeNode } from '@/structures/tree';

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
    if (node.children && node.children.length > 0) {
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

export function findCategoryPath(
  nodes: CategoryTreeNode[],
  targetId: string,
  trail: CategoryTreeNode[] = []
): CategoryTreeNode[] {
  for (const node of nodes) {
    const nextTrail = [...trail, node];
    if (node.id === targetId) return nextTrail;
    if (node.children && node.children.length > 0) {
      const found = findCategoryPath(node.children, targetId, nextTrail);
      if (found.length > 0) return found;
    }
  }
  return [];
}
