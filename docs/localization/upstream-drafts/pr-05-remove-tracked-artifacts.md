# PR 05: 追跡されている生成物の削除と、未使用 `label` の削除

- 元の項目: upstream-reports.md §10 §11 §19
- 状態: 未投稿。実装済み（ローカルブランチ `fix/remove-tracked-leftovers`、`60b442c`、
  `cfa0009` = v14.6.0 から分岐、未プッシュ）。PR 01〜03 のブランチとは衝突しない
- 変更: 削除 15 ファイル、`src/module/helpers/npc-generator.ts`（`label` を消すだけ）
- **`packs.tgz` は削除しない。** 旧パック `anarchy-acteurs`（アクター 160）と
  `anarchy-objets`（アイテム 559）の実データで、アクターは今の `src/packs` に 1 体も無い。
  消すかどうかは作者が決めることなので、本文で尋ねるだけにした。
- 本フォークとの違い: 未使用チャンクのうち `complication-data-*` 3 組は本フォークにも残っている。
- 投稿までに上流が再ビルドしていたら、未使用チャンクの名前を確かめ直す。
- Foundry 14.365 の画面で確認済み（2026-12-22、PR 01〜05 を合わせたビルド、新しいワールド）。

---

**Title:** chore: remove tracked build leftovers and an unused field

Three clean-ups, no behaviour change.

## 1. Tracked LevelDB leftovers under `public/packs/`

`.gitignore` ignores `/public/packs`, but these files are still tracked:

```
public/packs/anarchy-items-en/{CURRENT,LOCK,LOG}
public/packs/anarchy-items-fr/{CURRENT,LOCK,LOG}
```

`CURRENT` points at `MANIFEST-000024`, which is not committed, so in a fresh clone these two packs **can't be opened** (`MANIFEST-000024: No such file or directory`, with the `classic-level` library Foundry uses). `npm run pack:compendiums` replaces them with working packs, but then the four changed files show up in `git status`. With this PR the working tree stays clean.

**When you pull this**, git deletes those files from your working copy, which breaks the local `en` and `fr` packs. Running `npm run pack:compendiums` rebuilds them. If you have edits made in Foundry that are not in `src/packs` yet, run `npm run unpack:compendiums` before pulling.

This also removes `src/module/config/complication-data.ts.bak`, an older copy of `complication-data.ts`.

**Question:** `public/packs/packs.tgz` is tracked too, and I left it alone. It holds the old `anarchy-acteurs` and `anarchy-objets` packs, and its 160 actors are not in `src/packs`. Nothing in the repository refers to it, but the release workflow copies all of `public/`, so it should end up in every release zip. Do you want to keep it there, move it, or delete it?

## 2. Built chunks that nothing loads

Each rebuild with a new hash leaves the previous chunk behind. These four (each with its `.map`) are no longer referenced by `public/index.mjs` or anything else, and the `.mjs` files are copied into the release as well:

```
public/complication-data-11hSTXbu.mjs
public/complication-data-BXFhR2zh.mjs
public/complication-data-CFOrR8b8.mjs
public/gemini-image-UMVabYzt.mjs
```

The ones in use, `complication-data-C1wnYYhS.mjs` and `npc-drone-data-D9VyEE6s.mjs`, stay.

## 3. Unused `label` in the cyberdeck program table

`src/module/helpers/npc-generator.ts:1446` builds a table of `{ field, label }`, but only `field` is ever read, so the table is now a plain list of fields. If you meant to display the labels, the cyberdeck feat's existing locale keys would be the place to read them from.

## Testing

- [x] `npm test`, `npm run typecheck` and `npm run build` pass.
- [x] In a fresh clone, `pack:compendiums` builds the en, fr and de packs, all three open, and `git status` is clean afterwards.
- [x] Generated 200 deckers with the same random seed before and after: the results are identical.
- [x] In Foundry 14.365, the complication suggestions and the rigger drones (the two lazily loaded chunks) still work.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
