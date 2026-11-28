---
sidebar_position: 2
title: セットアップとアクセス
description: 初回セットアップ時に必要な Amplify Gen 2 の設定生成と、アクセス前提を整理します。
---

# Amplify セットアップとアクセス

このページは、開発開始時に必要な Amplify 関連の準備だけに絞ってまとめたものです。

## 何が必要か

バックエンドは Amplify Gen 2 です。ローカルで画面を起動するには、デプロイ済み Gen 2 ブランチの outputs から生成した設定が必要です。

- 生成先は `.amplify/gen2-frontend/`（Git 管理対象外）
- `amplify_outputs.json` と、検証済みのフロントエンド設定 `config.mjs` が作られる
- 実行には AWS 認証情報と、対象 Amplify アプリへのアクセス権が必要

`src/index.tsx` などが読み込む `@/aws-exports` は、Vite の設定で `.amplify/gen2-frontend/config.mjs` に置き換えられます。
そのため、未生成のままだと起動できません。

## 初回セットアップ手順

前提:

- Node.js 24 系と npm の準備が済んでいる
- AWS CLI などで利用する認証情報を用意している
- App ID、ブランチ、リージョンは管理者から共有された値を使う

設定の生成:

```bash
AWS_APP_ID=<your-app-id> AWS_BRANCH=<your-branch> AWS_REGION=<your-region> \
  node scripts/generate-frontend-amplify-config.mjs
```

開発サーバーの起動:

```bash
AWS_BRANCH=<your-branch> AWS_REGION=<your-region> npm start
```

補足:

- 認証プロファイルや SSO を使う場合は、事前に AWS 側のログインを済ませる
- 生成時と起動時で同じブランチ・リージョンを指定する
- 値が不明な場合は推測せず、管理者に確認する
- 実環境名や識別子は docs に記載しない

## 生成スクリプトが行うこと

`scripts/generate-frontend-amplify-config.mjs` は、Amplify Hosting のビルドと同じ手順で設定を作ります。

- `npx ampx generate outputs` で対象ブランチの outputs を取得する
- outputs のリージョンや必須項目を検証する
- Gen 1 から移行したブランチでは、デプロイプロファイルに登録した既存の Cognito / S3 を指しているか確認する

### Gen 1 から移行中のブランチ

デプロイプロファイルの `frontendSource` が `gen1` のブランチは、移行が完了するまで旧来の `src/aws-exports.js` を使います。
このファイルは Gen 1 環境から `npx @aws-amplify/cli pull --appId <your-app-id> --envName <your-env-name>` で取得します。
デプロイプロファイルと移行手順は [Gen 1 からの移行](/docs/developer/amplify/gen1-to-gen2-migration) を参照してください。

## 触ってよいもの・避けるもの

通常の開発で手動編集してよいのは、Amplify を利用するフロントエンドコードです。

- `src/shared/api/amplify/graphqlClient.ts`
- `src/shared/api/amplify/adminQueriesClient.ts`
- 各 feature / entity / page からの利用コード

一方で、次の領域は手動編集を避けます。

- `.amplify/gen2-frontend/**`
- `src/aws-exports.js`
- `src/shared/api/graphql/**`
- `src/ui-components/**`

これらを変える必要がある場合は、Amplify 側の設定変更や再生成を先に検討します。

## よくある詰まりどころ

### `Gen 2 frontend requires AWS_BRANCH and AWS_REGION`

`npm start` や `npm run build` に `AWS_BRANCH` と `AWS_REGION` が渡されていません。設定を生成したときと同じ値を指定してください。

### `.amplify/gen2-frontend/amplify_outputs.json` が見つからない

Gen 2 の設定が未生成です。`node scripts/generate-frontend-amplify-config.mjs` を実行してください。

### `Migrated frontend ...` で生成が失敗する

移行済みブランチの outputs が、デプロイプロファイルに登録した既存リソースや移管後の状態と一致していません。
対象ブランチと、デプロイプロファイルの `frontendResources` を確認してください。

### AWS 認証エラーで生成が失敗する

Amplify アプリへのアクセス権または AWS 認証状態が不足しています。利用中の認証方法を確認し、必要なら管理者へ問い合わせてください。

## 関連ページ

- [Amplify 概要](/docs/developer/amplify/overview)
- [Amplify 変更フロー](/docs/developer/amplify/change-workflow)
- [セットアップ](../getting-started/setup)
