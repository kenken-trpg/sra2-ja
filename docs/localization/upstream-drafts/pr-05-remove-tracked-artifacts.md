# PR 05: 追跡されている生成物の削除と、未使用 `label` の削除

- 元の項目: upstream-reports.md §10 §11 §19
- 状態: 未投稿
- 本フォークとの違い: 未使用チャンクのうち `complication-data-*` 3 組は本フォークにも残っている。
- 確認: `cfa0009`（v14.6.0）で対象はすべて残っている。見直しで、どこからも参照されない
  ビルド済みチャンク 4 組が見つかったので追加した（`public/index.mjs` を含む全 mjs / ts /
  json / hbs / yml を名前で検索して 0 件）。投稿時に再ビルドされていたら確かめ直す。
- `packs.tgz` を参照するスクリプトやワークフローは無い。リリース時のパックは
  `tools/compendium/packCompendiumsToPublic.mjs` が作っている。
- 変更: 削除 16 ファイル、`src/module/helpers/npc-generator.ts`（`label` を消すだけ）
- LevelDB の再現確認は `classic-level` で行った（upstream-reports.md §11）。
- `packs.tgz` は作者がパック配布に使っている可能性がある。消す前に聞く形にしてある。
- `## Testing` は上流から切ったブランチで実際に確かめてからチェックを付ける（未実施）。

---

**Title:** chore: remove tracked build leftovers and an unused field

Three clean-ups, no behaviour change.

## 1. Tracked LevelDB leftovers under `public/packs/`

`.gitignore` ignores `/public/packs`, but these files are still tracked:

```
public/packs/anarchy-items-en/{CURRENT,LOCK,LOG}
public/packs/anarchy-items-fr/{CURRENT,LOCK,LOG}
public/packs/packs.tgz
src/module/config/complication-data.ts.bak
```

`CURRENT` points at `MANIFEST-000024`, which is not committed, so a fresh clone has a LevelDB that **can't be opened**. With `classic-level` (what Foundry uses):

```
committed state → IO error: …/MANIFEST-000024: No such file or directory
empty directory → created fresh, opens fine
no directory    → created fresh, opens fine
```

So the committed files are worse than having nothing. This PR removes them from the index (`git rm --cached` for the pack directories, plain delete for the `.bak`).

**Question:** is `packs.tgz` something you use for distributing the packs? Nothing in the repository refers to it, and the release workflow builds the packs with `packCompendiumsToPublic.mjs`. If so I'll drop it from this PR.

## 2. Built chunks that nothing loads

Each rebuild with a new hash leaves the previous chunk behind. These four (each with its `.map`) are no longer referenced by `public/index.mjs` or anything else:

```
public/complication-data-11hSTXbu.mjs
public/complication-data-BXFhR2zh.mjs
public/complication-data-CFOrR8b8.mjs
public/gemini-image-UMVabYzt.mjs
```

The ones in use, `complication-data-C1wnYYhS.mjs` and `npc-drone-data-D9VyEE6s.mjs`, stay.

## 3. Unused `label` in the cyberdeck program table

`src/module/helpers/npc-generator.ts:1446` builds a table of `{ field, label }`, but only `field` is ever read:

```ts
const programs = [
  { field: 'cyberdeckBiofeedback', label: 'Biofeedback' },
  …
];
```

The `label`s are never shown, but they look like UI strings to anyone auditing for untranslated text. This removes them and leaves a list of fields. If you meant to display them, the cyberdeck feat's existing locale keys would be the place to read them from.

## Testing

- [ ] `npm run build` and `npm test` pass.
- [ ] The complication suggestions and the rigger drones (the two lazily loaded chunks) still work.
- [ ] Fresh clone: Foundry creates the packs normally.
