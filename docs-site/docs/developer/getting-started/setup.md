---
sidebar_position: 1
title: セットアップ
description: 開発開始時に必要な Node.js、依存パッケージ、Playwright 初期設定と主要コマンドをまとめます。
---

# セットアップ

このページは、本プロジェクトの開発を始めるための最小セットアップ手順です。

開発開始から PR 前確認までの全体像は [開発フロー](./development-flow) を参照してください。

## 前提

- Node.js 24 系 LTS（`.nvmrc` に記載のバージョン。CI・Hosting と同じ系列）
- npm 10 以上

## 手順

### 1. 依存パッケージのインストール

```bash
nvm use
npm ci
```

`npm ci` が `EUSAGE` とともにロックファイルの `Invalid` / `Missing` を報告する場合は、依存定義とロックファイルの整合性を修復します。

```bash
nvm use
npm install --package-lock-only --ignore-scripts
npm ci
```

`package-lock.json` の差分を確認してコミットしてください。`package.json` を変更した場合は、ロックファイルも同じコミットに含めます。Amplify のバックエンド・フロントエンド両方で Node.js 24 を選択して `npm ci` を実行するため、ローカルでの修復・確認も同じ Node.js 系列を使います。ビルド側の `npm ci` を `npm install` に置き換えて回避しないでください。

ビルド環境の Node.js と Lambda のランタイムは別の設定です。今回の統一では
Gen 2 Lambda の `runtime: 22` は変更していません。Gen 1 移行コマンドも、
使用する CLI バージョンの Node.js 対応条件を別途確認して実行してください。

### 2. E2E テスト用ブラウザのインストール（初回のみ）

```bash
npx playwright install --with-deps
```

### 3. E2E テストの認証状態を生成（初回のみ）

```bash
npm run test:e2e:setup
```

認証状態は `playwright/.auth/` に保存される。

## 主要コマンド

| コマンド                      | 内容                           |
| ----------------------------- | ------------------------------ |
| `npm start`                   | 開発サーバー起動（Vite）       |
| `npm run build`               | 本番ビルド                     |
| `npm run lint`                | ESLint                         |
| `npm run typecheck`           | TypeScript 型チェック          |
| `npm run test:unit`           | Jest ユニットテスト            |
| `npm run test:watch`          | Jest ウォッチモード            |
| `npm run docs:start`          | ドキュメント開発サーバー       |
| `npm run docs:build`          | ドキュメント本番ビルド         |
| `npm run docs:serve`          | ビルド済み docs の配信         |
| `npm run docs:search-preview` | 検索インデックス付き docs 確認 |

> push 前に `npm run typecheck && npm run test:unit` が自動実行される（`.githooks`）。

日常的なテストの進め方、E2E の使い分け、失敗時の確認は [テスト運用](../testing-operations) を参照してください。

## ドキュメント検索の確認方法

`npm run docs:start` は編集向けの開発モードで、検索プラグインの仕様上、検索インデックスは無効です。検索時に警告が表示されるのは正常です。

検索結果まで含めて確認する場合は、次を実行します。

```bash
npm run docs:search-preview
```

`docs:search-preview` は `docs:build` 後に `docs:serve` を起動するため、検索インデックスを含む状態で確認できます。

## Amplify 設定

ローカル起動に使う Amplify Gen 2 の設定は、デプロイ済みブランチの outputs から `node scripts/generate-frontend-amplify-config.mjs` で生成します。初回セットアップ時は別途 Amplify アプリへのアクセス権が必要です。

詳細は次の Amplify 専用ページを参照してください。

- [Amplify 概要](/docs/developer/amplify/overview)
- [Amplify セットアップとアクセス](/docs/developer/amplify/setup-and-access)
- [Amplify 変更フロー](/docs/developer/amplify/change-workflow)
