# PR 06: 低光量視野でアストラル体が見える

- 元の項目: upstream-reports.md §21
- 状態: 未投稿。実装済み（ローカルブランチ `fix/low-light-astral-forms`、`52daa50`、
  `cfa0009` = v14.6.0 から分岐、未プッシュ）。PR 01〜05 / 07 のブランチとは衝突しない
- 本フォークでは PR #25（`85ab9cb`）で修正済み、v14.6.0-ja.1 に収録。修正内容は同じで、
  違いはテストの system id だけ。
- 変更ファイル: `src/module/canvas/enhanced-vision.ts`、
  新規 `src/module/__tests__/enhanced-vision-astral-form.test.ts`
- 画面での確認は**本フォークのビルド**（Foundry 14.365、GM とプレイヤーの両方）で行った。
  上流のビルドでは未確認。

---

**Title:** fix(vision): do not reveal astral forms through low-light vision

## Problem

A character with low-light vision (elf, ork, or a feat granting it) sees astral forms without perceiving the astral plane: spirits that are not materialised, and the astral form of a projecting character. Only total darkness hides them.

To reproduce, on a scene with token vision and a darkness level below 1:

1. Place an elf, a troll, and a spirit switched to its astral form, with nothing between them.
2. Select the troll: the spirit is hidden, as expected.
3. Select the elf: the spirit is visible.

`SRA2Token.isVisible` (`astral-vision.ts:645`) correctly returns `false` for the elf. `EnhancedVisionToken.isVisible` (`enhanced-vision.ts:389`), which extends it, takes that `false` for a failed Foundry visibility test and tries the character's own visions; low-light detection accepts any token in line of sight. Thermographic vision is not affected, because `hasHeatSignature()` already excludes astral forms.

## Fix

Before trying the character's own visions, `EnhancedVisionToken.isVisible` checks `canSeeAstralForm()` for astral forms. An elf who does perceive the astral plane still sees them, unless something solid stands in between.

## Testing

- [x] `npm test`, `npm run typecheck` and `npm run build` pass. The new `enhanced-vision-astral-form.test.ts` covers spirits and projections, materialising, a viewer in astral perception, and a window in between; it fails without the fix.
- [x] In Foundry 14.365, with the same fix in my Japanese fork (based on v14.6.0): the elf no longer sees the spirit until it materialises, both as GM with the token selected and as the player who owns it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
