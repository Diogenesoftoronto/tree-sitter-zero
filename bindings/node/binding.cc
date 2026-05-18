#include <node_api.h>
#include "tree_sitter/api.h"

extern const TSLanguage *tree_sitter_zero(void);

static napi_value create_language(napi_env env, napi_callback_info info) {
  const TSLanguage *language = tree_sitter_zero();
  napi_value result;
  napi_create_external ArrayBuffer(env, (void *)language, sizeof(*language), NULL, NULL, &result);
  return result;
}

static napi_value init(napi_env env, napi_value exports) {
  napi_property_descriptor desc = {"language", NULL, create_language, NULL, NULL, NULL, napi_default, NULL};
  napi_define_properties(env, exports, 1, &desc);
  return exports;
}

NAPI_MODULE(NODE_GYP_MODULE_NAME, init)
