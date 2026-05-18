// Tree-sitter grammar for the Zero programming language
// https://zerolang.ai

module.exports = grammar({
  name: "zero",

  extras: ($) => [$.line_comment, $.block_comment, /\s/],

  word: ($) => $.identifier,

  reserved: {
    global: ($) => [
      "pub", "fun", "shape", "enum", "choice", "const", "type", "interface",
      "import", "use", "extern", "export", "static", "meta", "impl", "test",
      "c", "let", "mut", "if", "else", "while", "for", "match",
      "return", "check", "raises", "raise", "rescue", "defer", "break",
      "continue", "as", "true", "false", "null", "ref", "mutref", "owned",
      "Maybe", "in",
    ],
  },

  conflicts: ($) => [
    [$.primary_expression, $.shape_literal],
    [$.type, $.generic_type],
    [$.function_declaration, $.primary_expression],
    [$.rescue_expression, $.as_expression],
    [$.rescue_expression],
    [$.static_params, $.binary_expression],
    [$.generic_type, $.binary_expression],
    [$.rescue_expression, $.primary_expression],
    [$.rescue_expression, $.primary_expression, $.shape_literal],
    [$.shape_literal, $.block],
    [$.raises_clause],
    [$.const_declaration, $.as_expression],
    [$.static_param, $.primary_expression],
    [$.type, $.primary_expression],
    [$.generic_type, $.primary_expression],
    [$.array_type, $.array_literal],
    [$.binary_expression, $.postfix_expression],
  ],

  rules: {
    source_file: ($) => seq(repeat($.declaration)),

    // ---- Declarations ----
    declaration: ($) =>
      choice(
        $.function_declaration,
        $.shape_declaration,
        $.enum_declaration,
        $.choice_declaration,
        $.const_declaration,
        $.type_declaration,
        $.interface_declaration,
        $.test_declaration,
        $.import_declaration,
        $.extern_declaration,
        $.meta_declaration,
        $.impl_declaration,
      ),

    function_declaration: ($) =>
      seq(
        optional(choice("pub", "export")),
        optional("c"),
        "fun",
        field("name", $.identifier),
        optional($.static_params),
        $.param_list,
        optional(seq("->", field("return_type", $.type))),
        optional($.raises_clause),
        $.block,
      ),

    raises_clause: ($) =>
      seq("raises", optional(seq("{", repeat1(seq($.identifier, optional(","))), "}"))),

    shape_declaration: ($) =>
      seq(
        optional("pub"),
        "shape",
        field("name", $.identifier),
        optional($.static_params),
        seq("{", repeat(seq(choice($.field, $.function_declaration), optional(","))), "}"),
      ),

    enum_declaration: ($) =>
      seq(
        optional("pub"),
        "enum",
        field("name", $.identifier),
        optional(seq(":", $.type)),
        $.enum_body,
      ),

    enum_body: ($) => seq("{", repeat(seq($.identifier, optional(","))), "}"),

    choice_declaration: ($) =>
      seq(
        optional("pub"),
        "choice",
        field("name", $.identifier),
        optional($.static_params),
        $.field_list,
      ),

    const_declaration: ($) =>
      seq(
        optional("pub"),
        "const",
        field("name", $.identifier),
        ":",
        field("type", $.type),
        "=",
        field("value", $.expression),
      ),

    type_declaration: ($) =>
      seq(
        optional("pub"),
        "type",
        field("name", $.identifier),
        optional($.static_params),
        "=",
        field("value", $.type),
      ),

    interface_declaration: ($) =>
      seq(
        optional("pub"),
        "interface",
        field("name", $.identifier),
        optional($.static_params),
        seq("{", repeat(seq(choice($.field, $.function_signature), optional(","))), "}"),
      ),

    function_signature: ($) =>
      seq(
        "fun",
        field("name", $.identifier),
        optional($.static_params),
        $.param_list,
        optional(seq("->", field("return_type", $.type))),
        optional($.raises_clause),
      ),

    test_declaration: ($) =>
      seq("test", field("name", $.string), $.block),

    import_declaration: ($) => seq(choice("import", "use"), $.identifier, repeat(seq(".", $.identifier))),

    extern_declaration: ($) =>
      seq(
        "extern",
        optional("c"),
        choice(
          $.string,
          $.shape_declaration,
          $.const_declaration,
        ),
        optional(seq("as", $.identifier)),
        optional($.field_list),
      ),

    meta_declaration: ($) =>
      seq("meta", "(", field("expression", $.expression), ")"),

    impl_declaration: ($) =>
      seq("impl", $.type, $.block),

    // ---- Parameters and Fields ----
    param_list: ($) => seq("(", repeat(seq($.param, optional(","))), ")"),

    param: ($) =>
      seq(
        field("name", $.identifier),
        ":",
        field("type", $.type),
      ),

    field_list: ($) => seq("{", repeat(seq($.field, optional(","))), "}"),

    field: ($) =>
      seq(
        field("name", $.identifier),
        ":",
        field("type", $.type),
        optional(seq("=", field("default", $.expression))),
      ),

    static_params: ($) =>
      prec.dynamic(2, seq("<", repeat1(seq($.static_param, optional(","))), ">")),

    static_param: ($) =>
      choice(
        seq("static", field("name", $.identifier), ":", field("type", $.type)),
        seq(field("name", $.identifier), optional(seq(":", field("constraint", $.type)))),
      ),

    // ---- Types ----
    type: ($) =>
      choice(
        $.primitive_type,
        $.identifier,
        $.generic_type,
        $.ref_type,
        $.mutref_type,
        $.array_type,
        $.function_type,
        $.owned_type,
        $.optional_type,
      ),

    primitive_type: ($) =>
      choice(
        "Bool", "Void", "Type", "char", "usize", "isize",
        /u\d+/, /i\d+/, /f(?:16|32|64)/, /c_(?:int|long|size|char)/,
        "World", "Alloc", "Fs", "Net", "Env", "Args", "Clock", "Rand",
        "Proc", "Sync", "Vercel", "Request", "Response",
      ),

    generic_type: ($) =>
      prec.dynamic(1, seq(field("name", $.identifier), "<", repeat1(seq($.type, optional(","))), ">")),

    ref_type: ($) => seq("ref", "<", $.type, ">"),
    mutref_type: ($) => seq("mutref", "<", $.type, ">"),
    array_type: ($) => seq("[", field("length", $.expression), "]", field("element", $.type)),
    function_type: ($) => seq("fun", $.param_list, "->", $.type),
    owned_type: ($) => seq("owned", "<", $.type, ">"),
    optional_type: ($) => seq("Maybe", "<", $.type, ">"),

    // ---- Statements ----
    statement: ($) =>
      choice(
        $.let_statement,
        $.assignment_statement,
        $.if_statement,
        $.while_statement,
        $.for_statement,
        $.match_statement,
        $.return_statement,
        $.raise_statement,
        $.defer_statement,
        $.break_statement,
        $.continue_statement,
        $.expression_statement,
      ),

    let_statement: ($) =>
      seq(
        "let",
        optional("mut"),
        field("name", $.identifier),
        optional(seq(":", field("type", $.type))),
        "=",
        field("value", $.expression),
      ),

    assignment_statement: ($) =>
      seq(
        field("target", $.expression),
        "=",
        field("value", $.expression),
      ),

    if_statement: ($) =>
      seq(
        "if",
        field("condition", $.expression),
        field("consequence", $.block),
        optional(seq("else", field("alternative", choice($.block, $.if_statement)))),
      ),

    while_statement: ($) =>
      seq("while", field("condition", $.expression), $.block),

    for_statement: ($) =>
      seq("for", $.identifier, "in", $.expression, $.block),

    match_statement: ($) =>
      seq("match", field("value", $.expression), $.match_body),

    match_body: ($) =>
      seq("{", repeat($.match_arm), "}"),

    match_arm: ($) =>
      choice(
        seq(field("pattern", $.match_pattern), field("body", $.block)),
        seq(field("pattern", $.match_pattern), ":", field("value", $.expression)),
        seq(field("pattern", $.match_pattern), "=>", field("name", $.identifier), field("body", $.block)),
      ),

    match_pattern: ($) =>
      choice(
        $.enum_case_pattern,
        $.identifier,
        "_",
      ),

    enum_case_pattern: ($) =>
      seq(".", $.identifier, optional(seq("(", $.identifier, ")"))),

    return_statement: ($) => seq("return", $.expression),
    check_statement: ($) => seq("check", $.expression),
    rescue_expression: ($) =>
      seq(
        field("expression", $.expression),
        "rescue",
        optional(field("name", $.identifier)),
        field("body", choice($.block, $.expression)),
      ),

    raise_statement: ($) => seq("raise", $.expression),
    defer_statement: ($) => seq("defer", $.expression),
    break_statement: ($) => "break",
    continue_statement: ($) => "continue",
    expression_statement: ($) => $.expression,

    // ---- Expressions ----

    expression: ($) =>
      choice(
        $.as_expression,
        $.binary_expression,
        $.unary_expression,
        $.check_expression,
        $.postfix_expression,
        $.primary_expression,
        $.rescue_expression,
      ),

    as_expression: ($) =>
      prec.left(0,
        seq(
          field("value", $.expression),
          "as",
          field("type", $.type),
        ),
      ),

    binary_expression: ($) =>
      choice(
        prec.left(1, seq(field("left", $.expression), field("operator", "||"), field("right", $.expression))),
        prec.left(2, seq(field("left", $.expression), field("operator", "&&"), field("right", $.expression))),
        prec.left(3, seq(field("left", $.expression), field("operator", choice("==", "!=", "<=", ">=", "<", ">")), field("right", $.expression))),
        prec.left(4, seq(field("left", $.expression), field("operator", choice("+", "-", "|")), field("right", $.expression))),
        prec.left(5, seq(field("left", $.expression), field("operator", choice("*", "/", "%", "&", "^", "<<", ">>")), field("right", $.expression))),
      ),

    check_expression: ($) =>
      prec(6, seq("check", field("expression", $.expression))),

    unary_expression: ($) =>
      choice(
        prec(6, seq(field("operator", choice("-", "!", "~")), field("operand", $.expression))),
        prec(7, seq("&", optional("mut"), field("operand", $.expression))),
        prec(7, seq("*", field("operand", $.expression))),
      ),

    postfix_expression: ($) =>
      choice(
        prec.left(8, seq(field("object", $.expression), $.argument_list)),
        prec.left(8, seq(field("object", $.expression), ".", field("field", $.identifier))),
        prec.left(8, seq(field("object", $.expression), "[", field("index", $.expression), "]")),
        prec.left(8, seq(field("object", $.expression), "[", field("start", $.expression), "..", field("end", $.expression), "]")),
        prec.left(8, seq(field("object", $.expression), "[", field("start", $.expression), "..", "]")),
      ),

    primary_expression: ($) =>
      choice(
        $.parenthesized_expression,
        $.bool_literal,
        $.null_literal,
        $.number_literal,
        $.string,
        $.char_literal,
        $.identifier,
        $.builtin_call,
        $.shape_literal,
        $.array_literal,
      ),

    array_literal: ($) =>
      seq("[", repeat(seq($.expression, optional(","))), "]"),

    parenthesized_expression: ($) => seq("(", $.expression, ")"),

    builtin_call: ($) =>
      seq("@", field("name", $.identifier), $.argument_list),

    shape_literal: ($) =>
      seq($.identifier, "{", repeat(seq($.field_init, optional(","))), "}"),

    field_init: ($) =>
      seq(field("name", $.identifier), ":", field("value", $.expression)),

    argument_list: ($) => seq("(", repeat(seq($.expression, optional(","))), ")"),

    // ---- Literals ----
    bool_literal: ($) => choice("true", "false"),
    null_literal: ($) => "null",

    number_literal: ($) =>
      token(
        seq(
          choice(
            /0x[0-9A-Fa-f_]+/,
            /0b[01_]+/,
            /0o[0-7_]+/,
            /[0-9][0-9_]*(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/,
          ),
          optional(seq("_", /[A-Za-z_][A-Za-z0-9_]*/)),
        ),
      ),

    string: ($) =>
      seq('"', repeat(choice($.string_fragment, $.escape_sequence)), '"'),

    string_fragment: ($) => /[^"\\]+/,

    escape_sequence: ($) =>
      /\\(?:[nrt0"'\\]|x[0-9A-Fa-f]{2}|u\{[0-9A-Fa-f]+\})/,

    char_literal: ($) =>
      seq("'", choice(/[^'\\\n]/, /\\(?:[nrt0"'\\]|x[0-9A-Fa-f]{2})/), "'"),

    // ---- Block ----
    block: ($) => seq("{", repeat($.statement), "}"),

    // ---- Identifier ----
    identifier: ($) => /[A-Za-z_][A-Za-z0-9_]*/,

    // ---- Comments ----
    line_comment: ($) => /\/\/.*/,

    block_comment: ($) => seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/"),
  },
});
