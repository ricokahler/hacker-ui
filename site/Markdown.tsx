import { css } from 'flair';
import { t } from 'hacker-ui';
import { Anchor, Table } from 'hacker-ui/react';
import { Fragment } from 'react';
import { Code } from './Code';
import { resolveHref, type Block, type Inline } from './markdown';

const prose = css`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${t.space[4]};
  max-width: 72ch;
  overflow-wrap: break-word;

  & > :is(p, ul, ol) {
    margin: 0;
  }

  & :is(ul, ol) {
    display: grid;
    gap: ${t.space[1]};
    padding-inline-start: 1.4em;
  }

  & :not(pre) > code {
    padding: 0.1em 0.3em;
    border-radius: ${t.radius};
    background: ${t.color.sunken};
    color: ${t.color.text};
    font: 0.88em ${t.font.mono};
    overflow-wrap: anywhere;
  }

  & > :is(h3, h4) {
    margin: ${t.space[4]} 0 0;
    line-height: ${t.leading.tight};
  }

  & > h3 {
    font-size: ${t.type.title};
    font-weight: 700;
  }

  & > h4 {
    font-size: ${t.type.body};
    font-weight: 700;
  }
`;

function Inlines({ nodes, doc }: { nodes: Inline[]; doc: string }) {
  return nodes.map((node, index) => {
    switch (node.type) {
      case 'text':
        return <Fragment key={index}>{node.text}</Fragment>;
      case 'code':
        return <code key={index}>{node.text}</code>;
      case 'strong':
        return (
          <strong key={index}>
            <Inlines nodes={node.children} doc={doc} />
          </strong>
        );
      case 'em':
        return (
          <em key={index}>
            <Inlines nodes={node.children} doc={doc} />
          </em>
        );
      case 'link': {
        const href = resolveHref(node.href, doc);
        const children = <Inlines nodes={node.children} doc={doc} />;
        return href ? (
          <Anchor key={index} href={href}>
            {children}
          </Anchor>
        ) : (
          <Fragment key={index}>{children}</Fragment>
        );
      }
    }
  });
}

export type MarkdownProps = {
  blocks: Block[];
  /** The doc's path from the repository root, for relative links. */
  doc: string;
  /** Prefixes heading ids, so two docs never share one. */
  idPrefix: string;
  /** Extra anchors for old links: a heading's slug to the id that should land on it. */
  aliases?: Record<string, string>;
};

/** A parsed doc, without its title: the section around it shows that. */
export function Markdown({ blocks, doc, idPrefix, aliases = {} }: MarkdownProps) {
  let titled = false;
  return (
    <div className={prose}>
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'heading': {
            if (block.level === 1 && !titled) {
              titled = true;
              return null;
            }
            const Heading = block.level === 3 ? 'h4' : 'h3';
            return (
              <Heading key={index} id={`${idPrefix}-${block.id}`}>
                {aliases[block.id] && <span id={aliases[block.id]} />}
                <Inlines nodes={block.children} doc={doc} />
              </Heading>
            );
          }
          case 'paragraph':
            return (
              <p key={index}>
                <Inlines nodes={block.children} doc={doc} />
              </p>
            );
          case 'list': {
            const items = block.items.map((item, i) => (
              <li key={i}>
                <Inlines nodes={item} doc={doc} />
              </li>
            ));
            return block.ordered ? (
              <ol key={index} start={block.start === 1 ? undefined : block.start}>
                {items}
              </ol>
            ) : (
              <ul key={index}>{items}</ul>
            );
          }
          case 'code':
            return (
              <Code key={index} label={block.lang || 'text'}>
                {block.text}
              </Code>
            );
          case 'table':
            return (
              <Table key={index}>
                <thead>
                  <tr>
                    {block.head.map((cell, i) => (
                      <th key={i}>
                        <Inlines nodes={cell} doc={doc} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, i) => (
                        <td key={i}>
                          <Inlines nodes={cell} doc={doc} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </Table>
            );
        }
      })}
    </div>
  );
}
