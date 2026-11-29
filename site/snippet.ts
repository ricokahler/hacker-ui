/**
 * What the page shows of an example file: its imports and the markup it
 * returns. A file that does more than return markup is shown whole.
 */
export function snippet(source: string) {
  const [imports, body] = source.split('\nexport default function Example() {\n');
  const markup = body.match(/^ {2}return \(\n([\s\S]*)\n {2}\);\n\}\n?$/)?.[1] ?? body.match(/^ {2}return (.*);\n\}\n?$/)?.[1];
  if (markup === undefined) return source;

  let lines = markup.split('\n');
  if (lines[0].trim() === '<>') lines = lines.slice(1, -1);
  const indent = Math.min(...lines.map((line) => line.search(/\S/)).filter((column) => column >= 0));
  return `${imports}\n${lines.map((line) => line.slice(indent)).join('\n')}`;
}
