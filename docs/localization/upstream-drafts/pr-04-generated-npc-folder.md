# PR 04: 生成 NPC フォルダを名前ではなく flag で探す

- 元の項目: upstream-reports.md §15
- 状態: 未投稿。実装済み（ローカルブランチ `fix/generated-npc-folder-flag`、`29569ec`、
  `cfa0009` = v14.6.0 から分岐、未プッシュ）。PR 01〜03・05 のブランチとは衝突しない
- 本フォークとの違い:
  - flag のスコープは `SYSTEM.id`。本フォークでは `sra2-ja`、上流では `sra2` になる。
  - 引き継ぐ既存フォルダは `Generated` だけ。上流が作るフォルダは必ずこの名前なので、
    `Généré` などまで含めると、利用者が自分で作ったフォルダを取り込む恐れがある。
- 変更ファイル: 新規 `src/module/helpers/npc-folder.ts`、`src/module/helpers/npc-generator.ts`、
  `public/lang/{en,fr,de}.json`、新規 `src/module/__tests__/npc-folder.test.ts`
- **上流は今フォルダ名を翻訳していない**ので、今困るのは手で名前を変えたときだけ。
  差分の割に得るものが小さいため、出すのは最後でよい。上流が不要と言えば取り下げる。
- 仏語・独語のフォルダ名は仮。PR 本文で確認を依頼している。
- Foundry 14.365 の画面で確認済み（2026-12-22、PR 01〜05 を合わせたビルド、新しいワールド）。

---

**Title:** fix(npc-generator): find the "Generated" folder by flag, not by name

## Problem

Generated NPCs go into an Actor folder called `Generated` (`src/module/helpers/npc-generator.ts:1889`). The same literal is both the folder's name and the lookup key:

```ts
let folder = game.folders?.find((f) => f.type === "Actor" && f.name === "Generated");
if (!folder) folder = await Folder.create({ name: "Generated", … });
```

So if a GM renames the folder, the next generated NPC goes into a new `Generated` folder. It also means the name can't be localized: every world that already has the folder would get a second one.

## Fix

A small helper, `generatedNPCFolder()` in `src/module/helpers/npc-folder.ts`:

1. Return the Actor folder that has the flag `sra2.generatedNPCs`, if any.
2. Otherwise, take an existing Actor folder named `Generated`, set the flag on it, and return it. Its name is not changed.
3. Otherwise, create a new folder with the flag already set, named from the new key `SRA2.NPC_GENERATOR.FOLDER`: en `Generated`, fr `Généré`, de `Generiert`.

From then on the name no longer matters: the folder can be renamed, and changing the client language doesn't split it. **The French and German names are my own, please check them.**

The one case this can't recover is a folder that was renamed by hand **before** this change. It has no flag and no known name, so a new folder is created once.

## Testing

- [x] `npm test`, `npm run typecheck` and `npm run build` pass. The new `npc-folder.test.ts` covers the three cases above, a rename followed by a language change, folders that must be left alone, and generating riggers with their drones into a renamed folder.
- [x] In Foundry 14.365, in a world with a `Generated` folder: the next generated NPC goes into it, and still does after renaming the folder.
- [x] In Foundry 14.365, in a fresh world in French: a `Généré` folder is created.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
