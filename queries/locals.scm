; Locals / scoping for Zero

(function_declaration name: (identifier) @definition.function)
(shape_declaration name: (identifier) @definition.type)
(enum_declaration name: (identifier) @definition.type)
(choice_declaration name: (identifier) @definition.type)
(const_declaration name: (identifier) @definition.constant)
(type_declaration name: (identifier) @definition.type)

(param name: (identifier) @definition.parameter)
(static_param name: (identifier) @definition.parameter)
(let_statement name: (identifier) @definition.variable)
(field name: (identifier) @definition.field)

(identifier) @reference
