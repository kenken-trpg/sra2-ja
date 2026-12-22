# PR 03: NPC 生成チャットの言語

- 元の項目: upstream-reports.md §16 §17 §18
- 状態: 未投稿。実装済み（ローカルブランチ `fix/npc-chat-summary-language`、`ad9b23f`、
  `cfa0009` = v14.6.0 から分岐、未プッシュ）。PR 01 / 02 のブランチとは衝突しない
- 本フォークとの違い:
  - 本フォークのキーは `SRA2.NPC_GEN.CHAT.*`（フォークで新設した名前空間）。上流には
    `NPC_GEN` が無いので、既存の `SRA2.NPC_GENERATOR` の下に `CHAT` を置く。
  - 本フォークは金額の区切りを `game.i18n.lang` にし、話者名（`speaker.alias`）も
    キー化した。上流向けにはこの 2 つを**含めない**（上流は en / fr の二択で正しく
    動いており、変える理由が本フォーク側にしかない）。
- 確認: `cfa0009`（v14.6.0）で未修正。行番号を更新した。見直しで**技能名も常に仏語**
  （`:1919` の `def?.nameFr`）という漏れが見つかったので、原因 4 として追加した
  （本フォークは `skillName()` で対応済み。upstream-reports.md §18 にも追記）。
- ドイツ語環境では生成器のデータが英語になる（`getLang()` は fr 以外を en とみなす）。
  ラベルだけ独語になり、装備名は英語のまま。本文にもそう書いた。独語の値は仮。
- 変更ファイル: `src/module/helpers/npc-generator.ts`、`public/lang/{en,fr,de}.json`、
  新規 `src/module/__tests__/npc-chat-summary.test.ts`
- 同じファイルを触る `#148` は 2026-11-24 にマージ済み（v14.4.0）。最新の `upstream/master`
  から切れば衝突しない。
- Foundry 14.365 の画面で確認済み（2026-12-22、PR 01〜05 を合わせたビルド、新しいワールド）。

---

**Title:** fix(npc-generator): show the chat summary in the active language

## Problem

With the client in English, the chat card posted after generating an NPC is partly French — the attributes read `FOR … · VOL …`, the skills have French names, and the gear line reads, for example:

```
Armes : Tonfas Meridian Guardian, Bolas Meridian Tangle
```

This is the chat-card counterpart of #148, which fixed the dialog. Four separate causes, all in `src/module/helpers/npc-generator.ts`:

1. **Attribute abbreviations** (`:1923`) are hard-coded in French: `strength: "FOR"`, `willpower: "VOL"`. The sheet itself already has `SRA2.ATTRIBUTES.WILLPOWER_SHORT` (`WIL` / `VOL`).
2. **`Armes :`** (`:1969`) is hard-coded. (`Chrome :` and `Cash :` are too, but they happen to be the same word in both languages.)
3. **Gear names** (`:1946`, `:1951`) come from the templates, whose `name` is the French one. The created items do get the right name — `buildFeatItem()` picks `nameEn` in English — but the summary reads the templates instead of the items. So the same NPC's gear has one name on the sheet and another in the chat.
4. **Skill names** (`:1919`) are always `def.nameFr`, so the five top skills are listed in French (`Combat rapproché`, `Furtivité`, …) while the sheet has the names from the compendium.

## Fix

1. Read the abbreviations from `SRA2.ATTRIBUTES.*_SHORT`. `WILLPOWER_SHORT` already exists; this adds `STRENGTH_SHORT`, `AGILITY_SHORT`, `LOGIC_SHORT` and `CHARISMA_SHORT` next to it — en `STR` / `AGI` / `LOG` / `CHA`, fr `FOR` / `AGI` / `LOG` / `CHA`, de `STR` / `GES` / `LOG` / `CHA`, i.e. **French is unchanged**.
2. Add `SRA2.NPC_GENERATOR.CHAT.{CHROME,WEAPONS,CASH}`: en `Chrome` / `Weapons` / `Cash`, fr `Chrome` / `Armes` / `Cash`, de `Chrome` / `Waffen` / `Cash`.
3. Build the weapon and cyberware lists from `actor.items`, which at that point are the items just created by `createEmbeddedDocuments`, so the chat and the sheet show the same names. The existing "first two words" shortening for cyberware is kept as is. It suits the French word order better than the English (`Cyberbras Meridian`, but `Meridian Mk.III`); I can show the full names instead if you prefer.
4. Take each skill's name from the matching created item (same `system.slug`), falling back to the current `nameFr`.

In French, the labels, weapons and cyberware are unchanged; the skills now use the names on the sheet. In English, the summary becomes `STR 4 · AGI 5 · WIL 3 …`, `Weapons : …`, and the skill and gear names match the sheet. In German, the labels are translated, while skills and gear keep their English names, as on the sheet (outside French, the generator uses the English data and item pack).

**The German values are my own, please check them**, in particular the abbreviations.

## Testing

- [x] `npm test`, `npm run typecheck` and `npm run build` pass. The new `npc-chat-summary.test.ts` runs the generator for all nine archetypes in en, fr and de, checks the summary against the created items, and fails without the fix.
- [x] In Foundry 14.365, generated several NPCs in en, fr and de; the chat summary matches the sheet in each.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
