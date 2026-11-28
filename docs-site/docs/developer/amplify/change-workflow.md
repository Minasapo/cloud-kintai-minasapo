---
sidebar_position: 3
title: 変更フロー
description: Amplify に関わる変更時の基本フロー、生成物の扱い、確認観点を整理します。
---

# Amplify 変更フロー

このページは、Amplify に関わる変更を入れるときの基本フローと確認観点をまとめたものです。

## 基本フロー

Amplify に関わる変更は、次の順で進めるのを基本とします。

1. バックエンド設定やスキーマ変更の有無を判断する
2. 必要なら Amplify 側の変更を反映する
3. 再生成でローカル生成物を同期する
4. フロントエンドの利用コードを調整する
5. 型、表示、導線、関連ドキュメントを確認する

## 典型パターン

### GraphQL スキーマやデータ構造を変える場合

- Amplify 側の API 定義変更を先に行う
- 生成物を同期し、`src/shared/api/graphql/**` の差分を確認する
- feature / entity / page 側のクエリ利用コードを更新する
- 型エラーと画面崩れがないことを確認する

実際の作業順は [Amplify スキーマ変更手順](/docs/developer/amplify/schema-change-procedure) を参照してください。

### Auth や権限の前提が変わる場合

- 認証フローやアクセス制御の変更が Amplify 側に必要かを確認する
- `fetchAuthSession`、`signIn`、`Authenticator` の利用箇所を確認する
- ログイン後導線、セッション依存処理、管理者向け機能の到達性を見直す

### 管理系 API や Lambda を変える場合

- `AdminQueries` や関連 Lambda の変更有無を確認する
- `src/shared/api/amplify/adminQueriesClient.ts` を入口にしている呼び出し箇所を洗い出す
- リクエスト・レスポンスの前提が変わる場合は、利用側も合わせて更新する

## 手動編集を避ける領域

次の領域は生成物を含むため、直接編集しない前提で扱います。

- `src/aws-exports.js`
- `src/shared/api/graphql/**`
- `src/ui-components/**`

差分が必要になった場合は、まず Amplify 側の設定変更や再生成で反映できるかを確認してください。

## 変更時の確認観点

Amplify 関連の変更では、実装差分だけでなく次も合わせて確認します。

- スキーマ変更が既存クエリや mutation に影響していないか
- 生成物差分に想定外の変更が混ざっていないか
- `graphqlClient` や `adminQueriesClient` の利用箇所が壊れていないか
- 認証前提の画面、loader、hook に影響が出ていないか
- 既存ドキュメントの説明とずれていないか

## 関連ドキュメントも見直す

Amplify 変更の影響はドキュメントサイトにも及ぶことがあります。特に次のページは更新漏れが起きやすい対象です。

- [セットアップ](/docs/developer/getting-started/setup)
- [ディレクトリ構成](/docs/developer/architecture/directory-structure)
- Amplify 変更により仕様説明が変わる個別 developer docs

## 動作確認の最小セット

変更後は少なくとも次を確認します。

- `npm run typecheck`
- `npm run typecheck:backend`（Gen 2 の `amplify/` 配下）
- `npm run test:unit`
- 変更した画面または導線の手動確認
- docs も更新した場合は `npm run docs:build`

`npm run typecheck` とフロントエンドの `npm run build` だけでは、Gen 2 バックエンドの型エラーは検出できません。CI でも `npm run typecheck:backend` を実行し、Hosting の `ampx pipeline-deploy` より前に検出します。

CI と Hosting のバックエンド処理は、依存関係のインストール後に
`npm run typecheck:backend` と `npm run test:backend` を実行します。

### Hosting のフロント設定

Hosting の frontend preBuild は `scripts/generate-frontend-amplify-config.mjs` で設定を生成します。
Gen 2 の outputs を `.amplify/gen2-frontend/` へ生成し、標準 Vite ビルドの alias から利用します。
Auth / GraphQL / S3 と `AdminQueries` REST の変換は、ローカル起動と同じ関数を使います。
API や認証の設定値はソースへ固定せず、生成物もコミットしません。

- `AWS_APP_ID`、`AWS_BRANCH`、`AWS_REGION` は必須です。
- outputs の取得・検証が失敗した場合はビルドを止めます。
- デプロイプロファイルに `frontendResources` があるブランチでは、outputs が既存の Cognito / S3 と新しい API を指しているかも検査します。
- `frontendSource` が `gen1` のブランチは、移行が完了するまで Gen 1 の設定生成を使います。
- プロファイルのないブランチは、新規 Gen 2 環境として outputs から設定を生成します。

`aws-exports.js` や生成済みの設定を手動編集したり、別環境の outputs で置き換えたりしません。

型エラーまたは移行設定の回帰テストが失敗した場合、Hosting は
`ampx pipeline-deploy` に進みません。`test:backend` は AWS 接続・デプロイなしで
CDK テンプレート、権限、ブランチごとの設定、Lambda のバンドルを検証します。
これは実環境での認証・メール配送・バックアップ・refactor の成功を保証するものではありません。

Hosting は、リポジトリのルートに `amplify.yml` がある場合、その設定を
コンソールに保存されたビルド設定より優先します。
`get-app` の `buildSpec` だけで実行内容を判断せず、デプロイ対象コミットの
`amplify.yml` と実際のジョブログを照合してください。
詳細は [AWS のビルド設定](https://docs.aws.amazon.com/amplify/latest/userguide/build-settings.html) を参照してください。
ローカルで追加した検証も、対象コミットを push するまでは Hosting に反映されません。

frontend の postBuild は、Hosting の環境変数 `BUCKET_NAME` が未設定の場合、
Gen 2 outputs の Storage バケットへ `public/revision.json` を書き込みます。

Gen 2 のカスタムリソースでは、Gen 1 CLI の `AmplifyHelpers.getProjectInfo()` を使わず、既存の定義と同様に `AWS_BRANCH`（ローカルでは `sandbox`）を参照します。Backup/KMS の既存ロール選択は、ブランチ名ではなくデプロイプロファイルの移管済み資源で決まります。Gen 1 の環境名と Git ブランチ名は必ずしも一致しないため、移行時は実際のブランチと IAM ロールの対応を確認してください。

### デプロイプロファイル

環境固有の値（Gen 1 環境名、移管段階、既存テーブル・S3・REST API・Backup の名前、
送信元メール、招待 URL、フロント接続先の検証値）は、コードに分岐を書かず
`amplify/deployments/profiles.mjs` のブランチ別プロファイルで管理します。
読み込みと検証は `scripts/amplify-migration-environment.mjs` が担当し、
backend 定義・フロント設定生成・Vite 設定が同じプロファイルを参照します。

- プロファイルのないブランチは、Gen 1 資源を参照しない新規 Gen 2 環境として扱います。
- `AWS_BRANCH` が未指定のローカル合成は `sandbox` のプロファイルを使います。
- Hosting の環境変数 `AMPLIFY_DEPLOYMENT_PROFILES`（ブランチ名をキーにした JSON）を設定すると、
  同名ブランチのプロファイルを丸ごと置き換えます。
- 未知の項目や移管段階と矛盾する設定は、合成・ビルドの開始時にエラーにします。
- プロファイルとは別に、`main` ブランチは本番として扱います（招待メールの本番文面、
  SES 送信設定、GraphQL の API キー無効化など）。

実環境の ID を含むプロファイルは公開リポジトリへコミットしません。公開版の `profiles.mjs` は空の定義です。
項目の一覧と Gen 1 からの移行手順は [Gen 1 からの移行](/docs/developer/amplify/gen1-to-gen2-migration) を参照してください。
プロファイルを変更した場合は、対象ブランチのテンプレートを合成して差分を確認してからデプロイしてください。

## 関連ページ

- [Amplify 概要](/docs/developer/amplify/overview)
- [Amplify セットアップとアクセス](/docs/developer/amplify/setup-and-access)
- [Amplify スキーマ変更手順](/docs/developer/amplify/schema-change-procedure)
- [Gen 1 からの移行](/docs/developer/amplify/gen1-to-gen2-migration)
