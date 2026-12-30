# 漫画で学ぶ 世界の暮らしと働き方

日本で外国出身の同僚や取引先と働く人のための、独立した日本語の静的Web教材です。東京の計測機器メーカーを舞台に、6人の同僚がふるさとの食卓、家族の行事、仕事の進め方を語ります。教材IDは `world-cultures` です。

共通導入1章、中国編6章、インド編6章。各章は8コマの漫画、背景解説、職場で試せる工夫、関連章、参考資料で構成しています。「会話をテキストで読む」では場面と全員の台詞を読めます。国別目次と6つのテーマから同じ章に進めます。

![張、ジョエル、ミーラが同じテーブルを囲む教材の表紙](assets/illustrations/cover.webp)

## ダウンロードしたファイルを読む

納品時の `learn-world-cultures-site.zip` には配信用の139ファイルが入っています。展開先の `index.html` と `assets/`、`chapters/`、`countries/`、`themes/` などを一緒に置いてください。手元でHTTP表示する場合は、Python 3 があれば展開した `index.html` のあるフォルダで次のコマンドを使えます。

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

## GitHub Pages で公開する

現状と公開後の記入欄は[引き継ぎ](docs/handoff.md)にあります。外部への公開に進むときは、公開先の管理者が承認した独立リポジトリを使用してください。公開リポジトリにソースを置く場合は、編集用資料やコミット履歴も閲覧可能です。

1. GitHub で公開先と権限を確認し、`main` を公開元のブランチにします。新規の場合のリポジトリ名は `learn-world-cultures` を想定しています。`git remote -v` で宛先を確認してから、承認済みのリポジトリにコミットを反映します。
2. リポジトリの **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選びます。Actions の実行が許可され、`github-pages` 環境へ `main` からデプロイできることを確認します。
3. 以後の `main` への push で[公開ワークフロー](.github/workflows/pages.yml)が始まります。設定前に最初の push を済ませた場合、設定後に **Actions → Verify and publish the reader → Run workflow** で `main` を選んで実行します。
4. `build` で検査し、`actions/configure-pages` の `base_path` から実際の配置パスを組み立て、`dist/` だけをアップロードします。`deploy` ジョブが `pages: write`、`id-token: write` を使い、`github-pages` 環境に反映します。`main` 宛てプルリクエストでは検査とビルドだけを行います。
5. `deploy` の成功後、環境に表示された実際の `page_url` でトップ、国別、テーマ別、章への直リンクと再読み込みを確認します。URLと実行記録を[引き継ぎ](docs/handoff.md)に追記します。まなび日和からは確定したトップURLへの通常の外部リンクを想定しています。

設定の根拠は GitHub 公式の[Pages の概要](https://docs.github.com/ja/pages/getting-started-with-github-pages/what-is-github-pages)、[公開元の設定](https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)、[カスタムワークフロー](https://docs.github.com/ja/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)です。利用する Actions はワークフロー内でコミットに固定しています。

### ソースZIPから新しいリポジトリに移す場合

すでに Git 管理されている作業ディレクトリでは初期化を省きます。ZIPには `.git` の履歴を含めていません。展開後は `.github/workflows/pages.yml`、`.node-version` などドットで始まるファイルも使います。新しいフォルダでテストを終え、公開予定のファイルだけがそろっていることを確認して初期化します。

```sh
git init -b main
git add .gitattributes .gitignore .node-version .github AGENTS.md README.md assets content docs package.json package-lock.json scripts templates
git diff --cached --check
git status --short
git commit -m "Add the illustrated course and GitHub Pages workflow"
```

GitHubで作成した**空のリポジトリ**へ送るときは、事前に承認した Git のURLを `REPOSITORY_URL` に設定します。次の例は `origin` がまだ登録されていない場合用です。すでにコミットのある公開先へは先方の履歴を取り込み、差分を確認してから反映してください。

```sh
git remote add origin "$REPOSITORY_URL"
git remote -v
```

宛先と公開範囲を確認後、`git push -u origin main` で送ります。`main` への push は公開ワークフローの起動条件です。

## ファイル案内

- [編集ガイド](docs/content-guide.md)と[編集上の約束](AGENTS.md)に、データの項目、国や章の追加方法、検査の手順があります。
- [人物設定表](docs/characters.md)と[画像対応表](docs/panel-map.md)から[各話の台本](content/comics/)と絵をたどれます。
- [根拠対応表](docs/evidence-map.md)と[調査メモ](docs/research.md)には、参照箇所、対象範囲、閲覧できなかった資料と補完方法を記録しています。
- `scripts/` はデータ読み込み・検査・生成・ローカル配信、`templates/` は共通HTML、`assets/` は配信用画像・CSS、`content/` は教材データです。`dist/` と `stage/` は作り直せる出力先です。
