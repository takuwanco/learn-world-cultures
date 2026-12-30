# 漫画で学ぶ 世界の暮らしと働き方

**[教材を読む](https://takuwanco.github.io/learn-world-cultures/)**　｜　[国から探す](https://takuwanco.github.io/learn-world-cultures/countries.html)　｜　[中国編](https://takuwanco.github.io/learn-world-cultures/countries/china.html)　｜　[インド編](https://takuwanco.github.io/learn-world-cultures/countries/india.html)　｜　[テーマ別一覧](https://takuwanco.github.io/learn-world-cultures/themes.html)

日本で外国出身の同僚や取引先と働く人のための、独立した日本語の静的Web教材です。東京の計測機器メーカーを舞台に、6人の同僚がふるさとの食卓、家族の行事、仕事の進め方を語ります。教材IDは `world-cultures` です。

共通導入1章、中国編6章、インド編6章。各章は8コマの漫画、背景解説、職場で試せる工夫、関連章、参考資料で構成しています。「会話をテキストで読む」では場面と全員の台詞を読めます。国別目次から順に読んだり、国と6つのテーマを組み合わせて探したりできます。絞り込んだ一覧もURLで共有できます。

![張、ジョエル、ミーラが同じテーブルを囲む教材の表紙](assets/illustrations/cover.webp)

## ダウンロードしたファイルを読む

納品時の `learn-world-cultures-site.zip` には配信用の153ファイルが入っています。展開先の `index.html` と `assets/`、`chapters/`、`countries/`、`themes/` などを一緒に置いてください。手元でHTTP表示する場合は、Python 3 があれば展開した `index.html` のあるフォルダで次のコマンドを使えます。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

[配信用ファイルのトップ](http://127.0.0.1:8000/)を開きます。終了は Ctrl+C です。公開された静的サイトの読者側に Python や Node.js は不要です。

原稿や設定を更新する場合は `learn-world-cultures-source.zip` を展開し、以下の手順で進めます。`learn-world-cultures-artwork.zip` は書き出し前のコマを使いたい場合の補助資料です。

## 開発環境を用意する

ビルドは `.node-version` の Node.js 24.22.3 と同梱の npm で行います。外部 npm パッケージは使いません。作業ディレクトリはこの README のある場所です。

```sh
node --version
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run build
npm run preview
```

[ローカルのトップ](http://127.0.0.1:3000/)を開きます。プレビューを終了するには Ctrl+C を押します。ポートを変更する例は `npm run preview -- --port 4100` です。開発サーバーは生成済みファイルだけを配信します。編集後は別の端末で再ビルドしてからブラウザを更新します。

初期状態のビルドは相対リンクです。`dist/` を丸ごとコピーして HTTP サーバーで配信できます。閲覧は HTML・CSS・WebP・SVG だけで完結します。折りたたみには HTML の `details`、テーマ選択には通常のリンクを使います。サイトが閲覧履歴や進捗を保存する機能、追跡タグ、ログイン、データベース、同期処理はありません。原資料を開くときだけ各発行元へ移動します。

## 編集と確認

| 操作 | コマンドと結果 |
| --- | --- |
| 人物、出典、台本、本文を編集 | `content/` の JSON を更新。画像は `assets/` に保存 |
| 編集用の表を更新 | `npm run catalog` が人物設定表・根拠対応表・画像対応表を再生成 |
| 内容とリンクを確認 | `npm test` がID、話者、関連章、出典、画像、3通りの配置での内部リンクと生成表を検査 |
| 作画途中の確認 | `npm run draft` が `stage/` を作成して配信。`pending` のコマも場面と台詞を表示 |
| 公開用の生成 | `npm run build` が `dist/` を作り直す。未制作のコマがあれば停止 |
| 公開用を手元で読む | `npm run preview` が `dist/` だけを配信 |

テストは初期13章の存続と参照の整合性を確認します。外部サイトの内容、絵の整合性、本文の意味は編集時に原資料と画面で確認してください。画像制作時だけ使う道具と点検方法は[漫画制作手順](docs/manga-production.md)にまとめています。

### 配置パスの切り替え

`BASE_PATH` を省略すると相対パス、`/` でルート、`/learn-world-cultures/` でリポジトリ配下を明示します。明示するときは先頭と末尾に `/` を付け、ビルドとプレビューを同じ値にします。以下は POSIX シェルでの実行例です。

```sh
BASE_PATH=/ npm run build
BASE_PATH=/ npm run preview
```

次の確認に進む前にサーバーを止めます。

```sh
BASE_PATH=/learn-world-cultures/ npm run build
BASE_PATH=/learn-world-cultures/ npm run preview
```

サブディレクトリ配置では[トップ](http://127.0.0.1:3000/learn-world-cultures/)、[春節の章](http://127.0.0.1:3000/learn-world-cultures/chapters/china-02.html)、[食事の一覧](http://127.0.0.1:3000/learn-world-cultures/themes/food.html)を直接開き、再読み込みします。相対パス版に戻すには `BASE_PATH` を設定せず `npm run build` を実行します。各ページに実体のある `.html` を生成するため、任意パスを書き換えるルールは必要ありません。

## GitHub Pages の更新

[公開サイト](https://takuwanco.github.io/learn-world-cultures/)の配信元は、このリポジトリの [`gh-pages` ブランチ](https://github.com/takuwanco/learn-world-cultures/tree/gh-pages)のルートです。**Settings → Pages → Build and deployment** では **Deploy from a branch → gh-pages → / (root)** を使います。HTTPS を有効にしています。

原稿、画像、生成処理は `main` で管理します。作業ブランチからプルリクエストを作り、[検証ワークフロー](.github/workflows/pages.yml)の成功を確認してマージします。`main` の更新だけでは公開中の教材は変わりません。

### 公開用ファイルを反映する

次の例は、マージ済みの `main` から公開する場合の手順です。新しい一時ディレクトリで配信用のブランチを準備します。古いファイルを残さず、`dist/` の中身と Jekyll を使わないための空の `.nojekyll` だけを配置します。

```sh
git switch main &&
git pull --ff-only origin main &&
git status --short &&
npm ci --ignore-scripts --no-audit --no-fund &&
npm test &&
BASE_PATH=/learn-world-cultures/ npm run build
```

作業ツリーがクリーンで、検査とビルドが成功したことを確認します。

```sh
site=$(mktemp -d) &&
git clone --no-checkout --single-branch --branch gh-pages https://github.com/takuwanco/learn-world-cultures.git "$site" &&
cp -R dist/. "$site/" &&
touch "$site/.nojekyll" &&
git -C "$site" add -A &&
git -C "$site" diff --cached --stat
```

差分がなければ公開作業は不要です。意図した変更だけが含まれていることを確認してから、公開権限のあるアカウントで反映します。

```sh
git -C "$site" commit -m "教材の配信ファイルを更新" &&
git -C "$site" push origin gh-pages
```

GitHub の [Actions](https://github.com/takuwanco/learn-world-cultures/actions) で `pages build and deployment` の成功を確認します。トップ、国別目次、テーマ一覧から各章を開き、直リンクでの再読み込み、漫画と会話の表示を確認します。[引き継ぎ](docs/handoff.md)にリンク先と初版の検証結果があります。

### 公開方式を変更する場合

管理者が公開元を **GitHub Actions** に変更し、`github-pages` 環境で `main` からのデプロイを許可した場合は、同じワークフローが `main` の更新または手動実行で `dist/` を直接公開します。ブランチ公開中はこのデプロイをスキップし、二重に公開しません。

GitHub 公式資料　[Pages の概要](https://docs.github.com/ja/pages/getting-started-with-github-pages/what-is-github-pages) · [公開元の設定](https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [カスタムワークフロー](https://docs.github.com/ja/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## ファイル案内

- [編集ガイド](docs/content-guide.md)と[編集上の約束](AGENTS.md)に、データの項目、国や章の追加方法、検査の手順があります。
- [人物設定表](docs/characters.md)と[画像対応表](docs/panel-map.md)から[各話の台本](content/comics/)と絵をたどれます。
- [根拠対応表](docs/evidence-map.md)と[調査メモ](docs/research.md)には、参照箇所、対象範囲、閲覧できなかった資料と補完方法を記録しています。
- `scripts/` はデータ読み込み・検査・生成・ローカル配信、`templates/` は共通HTML、`assets/` は配信用画像・CSS、`content/` は教材データです。`dist/` と `stage/` は作り直せる出力先です。
