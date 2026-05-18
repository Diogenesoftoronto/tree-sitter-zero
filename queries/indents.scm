; Indentation for Zero

(block) @indent

[
  "}"
  "]"
  ")"
] @outdent

(if_statement consequence: (block) @indent)
(if_statement alternative: (block) @indent)
(while_statement) @indent
(for_statement) @indent
(match_body) @indent
