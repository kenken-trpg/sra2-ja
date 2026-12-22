# PR 07: 生成した近接武器のダメージに筋力が加算されない

- 元の項目: upstream-reports.md §22
- 状態: **投稿済み** [#158](https://github.com/VincentVk9373/sra2/pull/158)（2026-12-22）。`prfork` のブランチ
  `fix/generated-weapon-strength`、`2ecf607`、`cfa0009` = v14.6.0 から分岐。PR 01〜06 のブランチとは衝突しない
- 本フォークでは PR #26（`9c899c1`）で修正済み、v14.6.0-ja.1 に収録。修正内容は同じで、
  違いはテストの言語（ja を除く）とモックだけ。
- 英語・ドイツ語でも画面の略号は `FOR` になる。ルールブック準拠の武器は上流でも以前から
  そう表示されるので、この PR では変えず、本文で触れるだけにした。
- 変更ファイル: `src/module/helpers/npc-generator.ts`、`src/module/models/item-feat.ts`、
  新規 `src/module/__tests__/generated-weapon-damage.test.ts`
- 画面での確認は**本フォークのビルド**（Foundry 14.365、日本語）で行った。
  上流のビルドでは未確認。

---

**Title:** fix(npc-generator): count strength in the damage of generated weapons

## Problem

Outside French, melee weapons created by the NPC generator ignore the character's strength. With strength 2, a `STR+1` knife should have a damage value of 3; the sheet shows

```
VD: 1 (SRA2.ATTRIBUTES.STR+1)
```

and attacks use the wrong value too.

`buildFeatItem()` (`npc-generator.ts:1099`) stores `STR` or `STR+X` as the damage value unless the client is in French. That field is a code, not a label: `parseDamageValue()` and the other readers in `sheet-helpers.ts` only know `FOR` / `FOR+X`. They take `STR` for the name of an attribute, find none, and count 0. Every generated weapon with a strength-based damage value is affected.

## Fix

- The generator stores `FOR` / `FOR+X` in every language, as the weapon types and the item sheet already do.
- `FeatDataModel.migrateData()` rewrites the values already stored (`STR+1` → `FOR+1`), so existing NPCs are repaired when their items are loaded, without a world migration.
- The same line stored the other attributes in upper case (`AGILITY+1`), which the parsers do not match either. No generator template uses them today, but both changes above cover them.

The sheet shows `3 (FOR+1)` in every language, as it already does for the regular weapon types. Localizing that abbreviation would be a separate change.

## Testing

- [x] `npm test`, `npm run typecheck` and `npm run build` pass. The new `generated-weapon-damage.test.ts` generates all archetypes in en, fr and de and checks that every damage value can be read by the parsers; it fails in en and de without the generator fix.
- [x] In Foundry 14.365, with the same fix in my Japanese fork (based on v14.6.0): existing weapons went from `VD: 1` to `VD: 3 (FOR+1)`, new ones are stored as `FOR+1`, and an attack with 2 net hits applied 5 damage.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
