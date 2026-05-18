; Highlights for Zero programming language

; ---- Keywords ----
[
  "fun" "pub" "shape" "enum" "choice" "const" "type" "interface"
  "import" "use" "extern" "export" "static" "meta" "impl" "test"
] @keyword

; ---- Control flow ----
[
  "if" "else" "while" "for" "match"
] @keyword.control

; ---- Control flow statements ----
(break_statement) @keyword.control
(continue_statement) @keyword.control

; ---- Error handling ----
[
  "check" "raise" "raises" "rescue" "defer"
] @keyword.control

; ---- Declarations ----
"let" @keyword.declaration
"mut" @keyword.declaration
"return" @keyword.control.return
"as" @keyword.operator

; ---- Boolean and null ----
[
  "true" "false"
] @constant.builtin.boolean
(null_literal) @constant.builtin

; ---- Primitives ----
(primitive_type) @type.builtin

; ---- Types ----
(generic_type name: (identifier) @type)
(ref_type) @type
(mutref_type) @type
(array_type element: (_) @type)
(owned_type) @type
(optional_type) @type

; ---- Identifiers ----
(identifier) @variable

; ---- Function declarations ----
(function_declaration name: (identifier) @function)
(param name: (identifier) @variable.parameter)
(field name: (identifier) @variable.other.member)

; ---- Shape/Enum/Choice names ----
(shape_declaration name: (identifier) @type)
(enum_declaration name: (identifier) @type)
(choice_declaration name: (identifier) @type)
(interface_declaration name: (identifier) @type)
(const_declaration name: (identifier) @constant)
(type_declaration name: (identifier) @type)

; ---- Static params ----
(static_param name: (identifier) @variable.parameter)

; ---- Postfix expressions ----
(postfix_expression field: (identifier) @variable.other.member)

; ---- Literals ----
(number_literal) @constant.numeric
(string) @string
(char_literal) @constant.character
(bool_literal) @constant.builtin.boolean
(null_literal) @constant.builtin

; ---- Operators ----
"->" @punctuation.delimiter

; ---- Punctuation ----
[
  "(" ")" "{" "}" "[" "]"
] @punctuation.bracket
[
  "," "." ":"
] @punctuation.delimiter
"=" @operator

; ---- Comments ----
(line_comment) @comment.line
(block_comment) @comment.block

; ---- Imports ----
(import_declaration) @keyword.control.import

; ---- Field init ----
(field_init name: (identifier) @variable.other.member)

; ---- Builtin calls ----
(builtin_call name: (identifier) @function.builtin)
