# PR 01: アイテム検索の未定義ロケールキー

- 元の項目: upstream-reports.md §1
- 状態: 未投稿。実装済み（ローカルブランチ `fix/item-search-locale-keys`、`c5f0e28`、
  `cfa0009` = v14.6.0 から分岐、未プッシュ）
- 実装時に分かったこと: 以前の下書きは「追加ボタンにキーが出る」としていたが**誤り**。
  シートは自前で一覧を組み立て、定義済みの `SRA2.SEARCH.*` を使っている。
  `buildSearchResultsHtml()` はどこからも呼ばれない。実害があるのは通知だけ。
- 本フォークとの違い:
  - 本フォークは `item-search.ts` を `src/module/helpers/` へ移したが、上流向けには
    **移動しない**（差分が大きくなり、テストの `vi.mock` パスも変わる）。
  - 本フォークは `SRA2.ITEM_SEARCH.*` を新設したが、上流向けには既存の `SRA2.SEARCH` に
    足した。
- 変更ファイル: `item-search.ts`、`public/lang/{en,fr,de}.json`、
  新規 `src/module/__tests__/item-search-messages.test.ts`
- 仏語・独語の新規文言は仮。PR 本文で確認を依頼している。
- Foundry 14.365 の画面で確認済み（2026-12-22、PR 01〜05 を合わせたビルド、新しいワールド）。

---

**Title:** fix(item-search): define the locale keys the notifications use

## Problem

Adding an item from the search on the character sheet shows a raw locale key instead of a message: the notification reads `SRA2.SKILLS.ADDED`.

`addItemToActorFromUuid()` in `item-search.ts` uses four keys that do not exist in `en.json`, `fr.json` or `de.json`:

| Key | When |
| --- | --- |
| `SRA2.SKILLS.ADDED` | the item was added (`:365`) |
| `SRA2.ALREADY_EXISTS` | the actor already has it (`:359`) |
| `SRA2.SKILLS.ITEM_NOT_FOUND` | the UUID does not resolve (`:353`) |
| `SRA2.SKILLS.ERROR_ADDING` | adding it failed (`:370`) |

Foundry returns an undefined key unchanged, so nothing is logged — the key just appears in the UI.

## Fix

- Three new keys in the existing `SRA2.SEARCH` section, which the sheet's search already uses: `ADDED`, `ITEM_NOT_FOUND` and `ERROR_ADDING`.
- The duplicate warning uses the existing `SRA2.SKILLS.ALREADY_EXISTS` (`{name} is already on this character`).
- `buildSearchResultsHtml()` in the same file has two similar problems: an undefined `SRA2.SKILLS.ADD`, and a label that would show `{name}` literally. Nothing calls it at the moment, so this is not visible; I pointed it at the existing `SRA2.SEARCH.ADD` and `SRA2.SEARCH.ALREADY_ON_SHEET`. If you would rather delete it, that works too.

| Key | en | fr | de |
| --- | --- | --- | --- |
| `ADDED` | `{name} has been added` | `{name} a été ajouté` | `{name} wurde hinzugefügt` |
| `ITEM_NOT_FOUND` | `Item not found` | `Objet introuvable` | `Gegenstand nicht gefunden` |
| `ERROR_ADDING` | `Could not add the item` | `Impossible d'ajouter l'objet` | `Der Gegenstand konnte nicht hinzugefügt werden` |

**The French and German values are my own, please check them.**

## Testing

- [x] `npm test`, `npm run typecheck` and `npm run build` pass. The new `item-search-messages.test.ts` checks every message in en, fr and de, and fails without the fix.
- [x] In Foundry 14.365, added an item from the character sheet's search: the notification is translated.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
