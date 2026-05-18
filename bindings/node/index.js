const { Language } = require("tree-sitter/language");

const language = require("./binding").language;

class ZeroLanguage extends Language {
  constructor() {
    super(language);
  }
}

module.exports = ZeroLanguage;
