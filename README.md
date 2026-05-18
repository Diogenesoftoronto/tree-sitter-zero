# tree-sitter-zero

Tree-sitter grammar for the [Zero programming language](https://zerolang.ai).

**Unofficial and unaffiliated with Vercel.** This is a community-maintained grammar, not an official Vercel product.

## Status

Parses 60 of 65 example files from the Zero compiler test suite without errors. The 5 remaining files use advanced generic expressions with `<` angle brackets in expression context, which creates a fundamental ambiguity with the `<` comparison operator that tree-sitter cannot resolve without semantic analysis.

## Features

- Full Zero syntax: functions, shapes, enums, choices, interfaces, imports, externs
- Expression precedence: binary, unary, postfix (calls, member access, indexing, ranges)
- Effect system: `check`, `raise`, `raises`, `rescue` expressions
- Generic types and static parameters
- Array literals, shape literals, string/char/number literals
- Match statements with dot-pattern and arrow-pattern arms
- Methods inside shape declarations
- Default field values, generic constraints
- Semantic highlighting queries, indentation, textobjects, locals

## Install

### As an npm package

```bash
npm install tree-sitter-zero
```

### Build from source

Requires [tree-sitter CLI](https://tree-sitter.github.io/tree-sitter/creating-parsers/1-getting-started.html) >= 0.25:

```bash
git clone https://github.com/Diogenesoftoronto/tree-sitter-zero.git
cd tree-sitter-zero
npm install
npx tree-sitter generate   # regenerate src/ from grammar.js
npx tree-sitter build       # build native library
npx tree-sitter test        # run test suite
```

## Use in editors

### Helix

Copy `queries/` to `~/.config/helix/runtime/queries/zero/` and add the language entry from [`editors/helix/languages.toml`](editors/helix/languages.toml) to your Helix config.

### Neovim

Use with [nvim-treesitter](https://github.com/nvim-treesitter/nvim-treesitter):

```lua
local parser_config = require("nvim-treesitter.parsers").get_parser_configs()
parser_config.zero = {
  install_info = {
    url = "https://github.com/Diogenesoftoronto/tree-sitter-zero",
    files = { "src/parser.c" },
  },
  filetype = "zero",
}
```

## Zero-native tokenizer (experimental)

The `zero-src/` directory contains a scaffold for a Zero-language tokenizer that can be built with the Zero compiler itself. This is a work-in-progress effort to eventually replace the JavaScript grammar with a native Zero implementation.

```bash
cd zero-src
zero check .
zero test .
zero build --emit exe --target host . --out tokenizer
```

## Grammar architecture

The grammar uses tree-sitter 0.25's `reserved` field for keyword/identifier disambiguation. Keywords like `fun`, `let`, `if`, `return`, `check`, `raises`, etc. are listed in `reserved.global`, which causes the lexer to reject them as identifier matches. Built-in type names (`World`, `Alloc`, `Bool`, etc.) are intentionally NOT reserved so they can be used as identifiers in expression context (e.g., `Response.text("hello")`).

Expression precedence is handled with `prec.left` on a flat `choice` of expression types rather than deeply-nested precedence layers, which tree-sitter resolves more reliably.

## License

Apache-2.0
