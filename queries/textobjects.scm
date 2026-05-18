; Textobjects for Zero

(function_declaration (block) @function.inside) @function.around
(shape_declaration (_) @class.inside) @class.around
(enum_declaration (enum_body) @class.inside) @class.around
(choice_declaration (_) @class.inside) @class.around

(param_list) @parameter.inside
(argument_list) @parameter.inside

(block) @block.inside

(line_comment) @comment.inside
(block_comment) @comment.inside
