import { Lexer, Tokenizer, getDefaults, type Token, type Tokens } from "marked";

export const DEFAULT_MARKDOWN_MAX_DEPTH = 64;

export interface MarkdownLimits {
  /** Maximum block/inline nesting. Above this, show the plain source. Default 64. */
  maxDepth?: number;
}

class MarkdownLimitError extends Error {}

// Index the GFM email lookahead once per inline body, rather than searching the
// remaining suffix again at each text token. The token boundaries stay the same.
function emailPositions(text: string): { starts: Uint8Array; next: Int32Array } | null {
  if (!text.includes("@")) return null;
  const starts = new Uint8Array(text.length + 1);
  const next = new Int32Array(text.length + 1);
  next[text.length] = text.length + 1;
  const local = /[a-zA-Z0-9.!#$%&'*+\/=?_`{|}~-]/;
  for (let i = text.length - 1; i >= 0; i--) {
    const eligible = local.test(text[i]!);
    starts[i] = Number(eligible && (text[i + 1] === "@" || starts[i + 1] === 1));
    next[i] = !eligible && starts[i + 1] ? i + 1 : next[i + 1]!;
  }
  return { starts, next };
}

/** A fresh lexer and budget for each render, including each streaming prefix. */
export function lexMarkdown(source: string, limits: MarkdownLimits): Token[] | null {
  const maximum = limits.maxDepth ?? DEFAULT_MARKDOWN_MAX_DEPTH;
  if (!Number.isSafeInteger(maximum) || maximum < 1) throw new RangeError("maxDepth must be a positive safe integer");
  const tokenizer = new Tokenizer();
  const lexer = new Lexer({ ...getDefaults(), tokenizer });
  let depth = 0;
  const guard = <T>(run: () => T): T => {
    if (depth >= maximum) throw new MarkdownLimitError();
    depth++;
    try { return run(); } finally { depth--; }
  };
  const block = lexer.blockTokens.bind(lexer), inline = lexer.inlineTokens.bind(lexer);
  const inlineText = tokenizer.inlineText;
  const rules = tokenizer.rules;
  const emailAhead = "(?=[a-zA-Z0-9.!#$%&'*+\\/=?_`{\\|}~-]+@)";
  const fastText = new RegExp(rules.inline.text.source.split(emailAhead).join("(?!)"), rules.inline.text.flags);
  const exec = fastText.exec.bind(fastText);
  let context: { length: number; positions: ReturnType<typeof emailPositions> } | null = null;
  fastText.exec = (src: string) => {
    const match = exec(src);
    if (match && context?.positions) {
      const offset = context.length - src.length;
      const initial = match[1]!.length;
      const { starts, next } = context.positions;
      const end = starts[offset + initial] ? initial : Math.min(match[0].length, next[offset + initial]! - offset);
      match[0] = src.slice(0, end);
    }
    return match;
  };
  const withoutEmail = { ...rules, inline: { ...rules.inline, text: fastText } };
  tokenizer.inlineText = function (src) {
    this.rules = withoutEmail;
    try { return inlineText.call(this, src); } finally { this.rules = rules; }
  };
  lexer.blockTokens = ((...args: Parameters<Lexer["blockTokens"]>) => guard(() => block(...args))) as Lexer["blockTokens"];
  lexer.inlineTokens = (...args) => guard(() => {
    const previous = context;
    context = { length: args[0].length, positions: emailPositions(args[0]) };
    try { return inline(...args); } finally { context = previous; }
  });
  try {
    const tokens = lexer.lex(source);
    // Marked queues some inline bodies until after block parsing. Bound the
    // combined token tree too, before the ANSI renderer recursively walks it.
    const pending: Array<{ tokens: readonly Token[]; depth: number }> = [{ tokens, depth: 1 }];
    while (pending.length) {
      const current = pending.pop()!;
      if (current.depth > maximum) throw new MarkdownLimitError();
      const add = (children: readonly Token[] | undefined) => {
        if (children?.length) pending.push({ tokens: children, depth: current.depth + 1 });
      };
      for (const token of current.tokens) {
        add((token as { tokens?: Token[] }).tokens);
        if (token.type === "list") for (const item of (token as Tokens.List).items) add(item.tokens);
        if (token.type === "table") {
          const table = token as Tokens.Table;
          for (const cell of table.header) add(cell.tokens);
          for (const row of table.rows) for (const cell of row) add(cell.tokens);
        }
      }
    }
    return tokens;
  } catch (error) {
    if (error instanceof MarkdownLimitError) return null;
    throw error;
  }
}
