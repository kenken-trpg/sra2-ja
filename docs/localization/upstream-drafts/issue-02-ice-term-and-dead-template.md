# Issue 02: `ICE` の表記と、使われないテンプレートのパス（相談）

- 元の項目: upstream-reports.md §7 §8
- 状態: **投稿見送り**（2026-12-22 に決定）。§7 は不具合ではなく表記の好みの問題で、
  `ICE` も通じる表記。§8 は実害がない。下書きは残しておく。
- あらためて出す場合は、先に原書の用語集で `glace` の項を見て、`CI` / `IC` / `ice` の
  説明を確かめる（2026-12-22 の見直しでは原書と照合していない）。
  説明の英文も不自然なので、次の形に直す:
  "The glossary in the French core book explains *glace* as *CI*
  (*contre-mesures d'intrusion*), and gives *IC* as the English term, with *ice* as
  the colloquial form."
- 確認: `cfa0009`（v14.6.0）で §7 §8 とも変わっていないことを確認済み。
- 上流の既存 Issue #126「ICE à la place de GLACE」（2026-07-19 クローズ）は**仏語 UI に
  `ICE` が出ていた**件で、英語の表記を問う §7 とは別。混同されないよう本文で触れた。
- ドイツ語版の公式用語は未確認なので、de については現状の事実だけを書いた。
- §8 は本フォークでも直していない（実害がないため）。

---

**Title:** Question: `ICE` vs `IC` in en.json, and an unused template path in `character-sheet.ts`

Two small things, neither of them a bug in practice — just questions.

### `ICE` in the English strings

`en.json` uses `ICE` / `ICEs` in about 20 values. The French side uses *Glace* (see #126), and the newer `de.json` uses `ICE` like the English. This is only about the English spelling, not about reopening #126.

The core book's glossary defines *glace* as the abbreviation *CI* (*contre-mesures d'intrusion*) and gives *IC* as the English form, with *ice* as its colloquial form. So `ICE` isn't wrong — just the informal spelling. Do you want the English strings to follow the glossary (`IC`), or is `ICE` the intended choice? Either is fine; I only ask because translations that fall back to English inherit it.

### Unused template path

`src/module/applications/character-sheet.ts:23` sets

```ts
template: 'systems/sra2/templates/actor-character-sheet.hbs',
```

but that file doesn't exist (only `actor-character-sheet-v2.hbs` does). Nothing breaks, because only `CharacterSheetV2` is registered and it overrides `template`. It would only fail if the base class were ever registered directly. Should the path point at the v2 template, or be removed?
