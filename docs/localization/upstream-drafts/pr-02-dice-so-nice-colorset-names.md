# PR 02: Dice So Nice のカラーセット名を翻訳可能に

- 元の項目: upstream-reports.md §9
- 状態: **投稿済み** [#157](https://github.com/VincentVk9373/sra2/pull/157)（2026-12-22）。`prfork` のブランチ
  `fix/dice-so-nice-colorset-names`、`7548503`、`cfa0009` = v14.6.0 から分岐
- 本フォークとの違い: なし。`src/module/helpers/dice-so-nice.ts` の修正と
  `SRA2.DICE_SO_NICE.*` をそのまま持ち込める（`ja.json` 分だけ除く）。
- 変更ファイル: `src/module/helpers/dice-so-nice.ts`、`public/lang/{en,fr,de}.json`、
  新規 `src/module/__tests__/dice-so-nice.test.ts`
- 確認: `cfa0009`（v14.6.0）で未修正。該当コードと行番号は v14.3.3 から変化なし。
- v14.4.0 で `de.json` が増えたので、独語の値も足した。仏語・独語の新規文言は仮。
- Dice So Nice 6.4.6 のソースで、`description` が選択欄のラベルになることと、
  `diceSoNiceReady` が Foundry の `ready` より後に呼ばれることを確認した。
- Foundry 14.365 の画面で確認済み（2026-12-22、PR 01〜05 を合わせたビルド、新しいワールド）。

---

**Title:** fix(dice-so-nice): localize the colorset names

## Problem

The two Dice So Nice colorsets registered by the system have hard-coded English descriptions (`src/module/helpers/dice-so-nice.ts:23`, `:36`):

```ts
dice3d.addColorset({ name: SRA2_NORMAL_COLORSET, description: 'SRA2 - Normal dice', … });
dice3d.addColorset({ name: SRA2_RISK_COLORSET,   description: 'SRA2 - Risk dice',   … });
```

Dice So Nice shows `description` in its colorset picker, so these are visible strings, and they stay in English in a French or German client.

## Fix

Two new keys, read with `game.i18n.localize()` in `registerDiceSoNice()`:

```json
"DICE_SO_NICE": { "NORMAL": "SRA2 - Normal dice", "RISK": "SRA2 - Risk dice" }
```

`registerDiceSoNice()` runs from the `diceSoNiceReady` hook, which fires after i18n is initialized, so resolving the strings at registration time is safe.

**The English values are the current strings, so English is unchanged.** The French and German values are my own, please check them:

```json
"DICE_SO_NICE": { "NORMAL": "SRA2 - Dés normaux", "RISK": "SRA2 - Dés de risque" }
"DICE_SO_NICE": { "NORMAL": "SRA2 - Normale Würfel", "RISK": "SRA2 - Risikowürfel" }
```

## Testing

- [x] `npm test`, `npm run typecheck` and `npm run build` pass. The new `dice-so-nice.test.ts` checks the registered names in en, fr and de.
- [x] In Foundry 14.365 with Dice So Nice enabled, the colorset picker shows the names in the client language (en / fr / de).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
