# Issue 01: データとロケールの不整合（まとめて 1 件）

- 元の項目: upstream-reports.md §2 §3 §4 §5 §6 §12 §13 §14
- 状態: **投稿済み** [#156](https://github.com/VincentVk9373/sra2/issues/156)（2026-12-22）。返事待ちの質問: `Velvet` の職業、
  `public/lang/en/` の要否
- 本フォークでの対応: どれも直していない（上流のデータで、直すと追従が難しくなる）
- 確認: `cfa0009`（v14.6.0）で、挙げた項目がすべて残っていることを確認済み。
- 見直し: 以前の項目 2・3（英語訳に残る仏語、`id` の重複。§3 §4）は、**廃止された旧パック用の
  Babele 翻訳**の話で、読み込む処理も無効。利用者への影響が無いため、不具合としては
  取り下げ、「まだ必要なファイルか」という質問（項目 6）に変えた。
- メモ:
  - §14 は、現在の英語パック（`src/packs/anarchy-items-en/`）にも同じ名前が残っているので、
    そちらを報告する。現在の英語パックで仏語の機能語が残る名前・説明文はこの 1 件だけ。
  - 原書（仏語版基本ルールブック）の語を根拠にしている箇所は、語そのものだけを
    引用し、本文の文章は引用しない（translation-rules.md §11）。
  - §5 の `Proxénète : Velvet` は質問として出す。

---

**Title:** Data inconsistencies found while localizing (manifest, English item pack, NPC generator, vehicle labels)

While working on a Japanese localization of this system, I went through the data and locale files and found a handful of inconsistencies. None of them is fixed here — I am reporting them so you can decide what is intended. Line numbers are against `cfa0009` (v14.6.0).

Where I say "the core book", I mean the French core rulebook; I only compared the terms, not any text.

### 1. The manifest's cover image does not exist

`public/system.json:127` points `media[0].url` at `systems/sra2/style/sra2-logo.webp`, but there is no file named `sra2-logo*` anywhere in the repository, so the cover is broken in Foundry's package list. The closest existing file is `public/img/interface/sra2/sra2_logo.svg` — I don't know whether that is the intended one.

### 2. An untranslated name in the English item pack

`src/packs/anarchy-items-en/specialization_Sp____La_rue_W2YzD0HKMXLbC654.json` is named `Spec: La rue`. The core book's specialization is *la rue*, so `Spec: Street` looks right. The German pack already has it translated (`Spez: Straße`).

### 3. NPC generator: French and English names that describe different items

In `src/module/config/npc-generator-data.ts`, four entries have a `name` and `nameEn` that do not match, so switching languages shows a different item:

| Line | `name` | `nameEn` | Notes |
| --- | --- | --- | --- |
| 1130 | `Lame monofilament Whisper` (blade) | `Whisper Monofilament Whip` (whip) | The French description says *Fouet* (whip), and the core book has *fouet monofilament* but no *lame monofilament*. The French name looks wrong. |
| 1337 | `Grenades fumigènes Meridian Haze` (smoke) | `Meridian Haze Gas Grenades` (gas) | `weaponType: 'gas-grenades'` and the description is tear gas. The real smoke grenade is a separate entry at line 2095 (`HazeCloud`). The French name looks wrong. |
| 2367 | `Blouson de moto SteetHide` | `StreetHide Biker Jacket` | Typo: `SteetHide`. |
| 2654 | `Proxénète : Velvet` | `Fixer: Velvet` | **Question:** these are different jobs. The table already has `Recruteur du milieu : Broker` as the fixer-like contact, so I suspect the French is intended and the English should change — but I can't tell from outside. Which one did you mean? |

### 4. One vehicle type with two names (twice)

The vehicle-type label and the vehicle template disagree:

| Key | en | fr | de |
| --- | --- | --- | --- |
| type label `bus-truck` (line 170 in all three) | `Bus / Truck` | `Bus / Camion` | `Bus / LKW` |
| template `BUS_TRUCK` (`en.json:890`, `fr.json:757`, `de.json:890`) | `Bus / Semi-trailer (…)` | `Bus / Semi-remorque (…)` | `Bus / Sattelschlepper (…)` |
| type label `glider-wing` (line 176 in all three) | `Glider Wing` | `Aile planante` | `Gleitflügel` |
| template `GLIDER_WING` (`en.json:896`, `fr.json:763`, `de.json:896`) | `Glider wing (…)` | `Aile volante (…)` | `Gleitflügel (…)` |

The core book uses *bus / semi-remorque* and *aile volante*, so the type labels seem to be the ones that drifted. (For the glider, only the French label differs; English and German are consistent.)

### 5. Spelling: `Bâteau`

`fr.json:758` (`RIGID_INFLATABLE_BOAT`) reads `Bâteau pneumatique semi-rigide`. The word is *bateau*, without the circumflex (the core book spells it that way too).

### 6. Question: are the files in `public/lang/en/` still needed?

`sra2.anarchy-acteurs.json`, `sra2.anarchy-objets.json` and `sra2.sra2-skills.json` are Babele translations for packs that `system.json` no longer lists, and the call to `initializeBabele()` is commented out (`src/module/sra2-system.ts:187`). As far as I can tell nothing reads them. Can they be removed, or do you plan to bring those packs back?

I ask because they have problems of their own (French text left in the English values, six duplicate `id`s in `sra2.anarchy-objets.json`), which only matter if the files are still in use.

---

I'm happy to send PRs for any of these once you tell me which way you want them.
