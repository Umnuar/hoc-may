# Dictation pronunciation data

The separate vocabulary dataset in dictation-ipa.json is a subset of [ipa-dict](https://github.com/open-dict-data/ipa-dict), compiled by dohliam (2016), with omissions filled and a small number of contextual pronunciations added in scripts/ipa.mjs for this course (2026-12-19).

- [ipa-dict](https://github.com/open-dict-data/ipa-dict) — [MIT](public/ipa-dict-LICENSE.txt).
- US transcriptions derive from [cmudict-ipa](https://github.com/lingz/cmudict-ipa) by Lingliang Zhang, with stress markers via [syllabify](https://github.com/kylebgorman/syllabify). See [MIT notice](public/cmudict-ipa-LICENSE.txt).
- UK transcriptions derive from [ipacards](https://github.com/leoboiko/ipacards) by leoboiko. The UK data and modifications to it are provided under [GPL version 3](public/ipacards-LICENSE.txt). The source subset is included in editable JSON form. Source lists [US](https://github.com/open-dict-data/ipa-dict/blob/master/data/en_US.txt) and [UK](https://github.com/open-dict-data/ipa-dict/blob/master/data/en_UK.txt). Use node scripts/ipa.mjs with dictation-data.json to repeat extraction against the current upstream lists.
