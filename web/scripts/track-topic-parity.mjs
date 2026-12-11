import ts from 'typescript';

export function extractTrackModuleTopics(source) {
  const sourceFile = ts.createSourceFile('track.ts', source, ts.ScriptTarget.Latest, true);
  const modules = new Map();

  function visit(node) {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === 'm' &&
      ts.isNumericLiteral(node.arguments[0]) &&
      ts.isArrayLiteralExpression(node.arguments[7])
    ) {
      const topics = node.arguments[7].elements;
      if (topics.every(ts.isStringLiteralLike)) {
        modules.set(Number(node.arguments[0].text), topics.map(topic => topic.text));
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return modules;
}

export function normalizeTopicTitle(title) {
  return title
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[‐‑‒–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}
