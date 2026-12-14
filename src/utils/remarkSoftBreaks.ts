import type { PhrasingContent, Root, RootContent } from 'mdast';

type ParentNode = { children?: (RootContent | PhrasingContent)[] };

const SOFT_BREAK = /[ \t]*\r?\n[ \t]*/g;

function transformChildren(parent: ParentNode) {
  const { children } = parent;
  if (!children?.length) return;
  for (let index = children.length - 1; index >= 0; index -= 1) {
    const child = children[index];
    if (child.type === 'text') {
      if (!child.value.includes('\n')) continue;
      const parts = child.value.split(SOFT_BREAK);
      if (parts.length <= 1) continue;
      const replacement: PhrasingContent[] = [];
      parts.forEach((part, partIndex) => {
        if (partIndex > 0) replacement.push({ type: 'break' });
        if (part) replacement.push({ type: 'text', value: part });
      });
      children.splice(index, 1, ...replacement);
    } else if ('children' in child) {
      transformChildren(child as ParentNode);
    }
  }
}

export function remarkSoftBreaks() {
  return (root: Root) => {
    transformChildren(root);
  };
}
