export interface CategoryTreeNode {
  id: string;
  label: string;
  description?: string;
  children?: CategoryTreeNode[];
}

export interface FlatCategoryRow {
  id: string;
  parent_id: string | null;
  name: string;
  description?: string | null;
  order_index?: number;
}

export function buildCategoryTree(rows: FlatCategoryRow[]): CategoryTreeNode[] {
  const sorted = rows.toSorted((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
  const nodeMap = new Map<string, CategoryTreeNode>();
  const roots: CategoryTreeNode[] = [];

  for (const row of sorted) {
    nodeMap.set(row.id, {
      id: row.id,
      label: row.name,
      description: row.description ?? undefined,
      children: [],
    });
  }

  for (const row of sorted) {
    const node = nodeMap.get(row.id)!;
    if (row.parent_id && nodeMap.has(row.parent_id)) {
      const parent = nodeMap.get(row.parent_id)!;
      parent.children = parent.children ?? [];
      parent.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}
