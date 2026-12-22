# 上流への Issue / PR 下書き

[upstream-reports.md](../upstream-reports.md) の 22 項目のうち 21 項目を、上流
（`VincentVk9373/sra2`）にそのまま投稿できる形に起こした下書き。
§20（ほかの未定義キー 5 件）はまだ下書きにしていない。

**投稿済みは issue-01（[#156](https://github.com/VincentVk9373/sra2/issues/156)）、pr-02（[#157](https://github.com/VincentVk9373/sra2/pull/157)）、
pr-07（[#158](https://github.com/VincentVk9373/sra2/pull/158)）。** issue-02 は投稿を見送る。残りは未投稿で、
投稿するかどうか・いつ出すかは人間が決める。
本文は英語（マージ済みの PR #148 / #149 と同じ書き方）。各ファイルの
`---` より上は本フォーク用のメモで、投稿するのは `---` より下だけ。

確認した上流の木: `upstream/master` = `cfa0009`（`v14.6.0`）。
2026-12-22 に v14.3.3 基準から見直し、**上流で直っていた項目は 0 件**だった。
行番号はすべてこの時点のもの。投稿前に上流が動いていないか確認し、
動いていたら行番号と再現手順を確かめ直す。

## 一覧

| ファイル | 種別 | 元の項目 | 上流での変更 | 状態 |
| --- | --- | --- | --- | --- |
| [issue-01-data-inconsistencies.md](issue-01-data-inconsistencies.md) | Issue | §2 §5 §6 §12 §13 §14（§3 §4 は質問のみ） | なし（報告のみ） | 投稿済み [#156](https://github.com/VincentVk9373/sra2/issues/156) |
| [issue-02-ice-term-and-dead-template.md](issue-02-ice-term-and-dead-template.md) | Issue | §7 §8 | なし（相談） | **投稿見送り**（不具合ではなく実害もないため） |
| [pr-01-item-search-locale-keys.md](pr-01-item-search-locale-keys.md) | PR | §1 | lang 3 + `item-search.ts` + テスト | 未投稿・実装済み・画面で確認済み |
| [pr-02-dice-so-nice-colorset-names.md](pr-02-dice-so-nice-colorset-names.md) | PR | §9 | lang 3 + `dice-so-nice.ts` + テスト | 投稿済み [#157](https://github.com/VincentVk9373/sra2/pull/157) |
| [pr-03-npc-chat-summary-language.md](pr-03-npc-chat-summary-language.md) | PR | §16 §17 §18 | lang 3 + `npc-generator.ts` + テスト | 未投稿・実装済み・画面で確認済み |
| [pr-04-generated-npc-folder.md](pr-04-generated-npc-folder.md) | PR | §15 | lang 3 + `npc-generator.ts` + 新規 helper + テスト | 未投稿・実装済み・画面で確認済み |
| [pr-05-remove-tracked-artifacts.md](pr-05-remove-tracked-artifacts.md) | PR | §10 §11 §19 | 削除のみ（`packs.tgz` は残す） | 未投稿・実装済み・画面で確認済み |
| [pr-06-low-light-astral-forms.md](pr-06-low-light-astral-forms.md) | PR | §21 | `enhanced-vision.ts` + テスト | 未投稿・実装済み・画面は本フォークで確認済み |
| [pr-07-generated-weapon-strength.md](pr-07-generated-weapon-strength.md) | PR | §22 | `npc-generator.ts` + `item-feat.ts` + テスト | 投稿済み [#158](https://github.com/VincentVk9373/sra2/pull/158) |

## 出す順番の案

#148 / #149 は 2026-11-24 にマージされ、v14.4.0 に入った。待つ理由はなくなった。

1. `issue-01` は投稿済み。`issue-02` は投稿を見送る（2026-12-22 に決定）。
2. `pr-07` は投稿済み。`pr-06` も遊びに直接影響する不具合の修正なので、ほかより先に出す。
3. 残りの PR は 1 本ずつ。`pr-02` は投稿済みなので、反応を見て
   `pr-01` → `pr-03` → `pr-05` → `pr-04`。
   `pr-03` は #148 の続きとして出せる。`pr-04` は移行処理を含み、判断材料が一番
   多いので最後。

## PR を作るときの注意

- 本フォークの修正をそのまま持ち込まない。**本フォーク固有のもの**
  （`sra2-ja` の system id、`ja.json`、`npc-generator-data-ja.ts`、
  `needsLocaleText()` など日本語向けの分岐、フォーク独自のテスト）は除く。
- ブランチは `prfork`（`kenken-trpg/sra2`）に、`upstream/master` から切る。
  本フォークの `master` から切ると 80 件以上の無関係なコミットが乗る。
- PR 本文の末尾に Claude Code の表記を入れてある（マージ済みの #148 / #149 と同じ）。
  上流に AI 利用の可否を書いた文書は無いが、上流自身のコミットにも Claude の
  共同作成者表記が 121 件ある（2026-12-22 時点）。
- フランス語・ドイツ語の新規文言は本フォークで用意した仮のもの。PR 本文で
  確認してほしいと明記してある。
- ロケールキー名は本フォークと異なる場合がある（上流の既存の名前空間に
  合わせたため）。各ファイルのメモ欄に対応を書いた。
