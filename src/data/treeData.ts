export interface TreeNode {
  id: string;
  label: string;
  x: number;
  y: number;
  size: number;
  tags: string[];
  type: 'root' | 'branch' | 'leaf';
  parent?: string;
  forest: string; // 教材分类: c1, c2, c3, s1, s2, s3
}

export const PHYSICS_FOREST: TreeNode[] = [];
