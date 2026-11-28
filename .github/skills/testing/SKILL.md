---
name: testing
description: "garaku-frontend における Unit (Jest)、Integration (React Testing Library)、E2E (Playwright) テストの作成・実行・修正のためのガイドラインとワークフロー。使用タイミング: 単体テストの作成、統合テストの作成、Playwright E2E テストの作成、テストの実行、テスト失敗の修正時。"
argument-hint: "オプション: テスト種別 (unit/integration/e2e) または対象ファイルパス"
user-invocable: true
---

# garaku-frontend テストワークフロー

このスキルは、プロジェクトの規約に沿ってテストの計画・作成・実行・修正を行うためのステップバイステップのガイドラインを提供します。

## 使用タイミング

- 関数の単体テスト、フック（Hooks）、ユーティリティの作成
- React コンポーネントや機能の統合テストの作成
- 主要なユーザーフローに対する Playwright E2E テストの作成
- 失敗したテストの修正やテストスイートのリファクタリング

## テストピラミッドと責務

| レベル          | フレームワーク               | スコープと目的                                           | 配置場所                                          |
| --------------- | ---------------------------- | -------------------------------------------------------- | ------------------------------------------------- |
| **Unit**        | Jest                         | 純粋関数、バリデーション、ヘルパーロジック、Hooks の検証 | 対象と同階層の `__tests__/` または `*.test.ts(x)` |
| **Integration** | Jest + React Testing Library | コンポーネントの表示、ユーザー操作、機能連携の検証       | 対象と同階層の `__tests__/` または `*.test.ts(x)` |
| **E2E**         | Playwright                   | ログイン後の主要業務フローのエンドツーエンド検証         | `playwright/tests/<機能名>/`                      |

## 手順

### 1. テストのスコープとレベルの特定

1. 上記の表に基づき、対象が **Unit**、**Integration**、**E2E** のいずれを必要としているか判断します。
2. 対象ディレクトリまたは `playwright/tests/` 内の既存のテストファイルを確認し、プロジェクトのパターンに従います。

### 2. テスト環境とモックの準備

- **ユーティリティ**: 原則として `src/shared/test-utils` の `renderWithProviders` を使用します。
- **モックファクトリ**: インラインでオブジェクトを手動作成するのではなく、`createMockAppConfig`, `createMockUser`, `createMockAttendance` などのファクトリを使用します。
- **Jest モック**:
  - `jest.mock` はファイル先頭で宣言します。
  - メソッドの監視には `jest.spyOn` を使い、`afterEach` で `jest.restoreAllMocks()` または `jest.clearAllMocks()` を実行して副作用を隔離します。
  - 内部状態ではなく、ユーザー観点の振る舞いを検証します。
- **Hooks テスト**:
  - `@testing-library/react` の `renderHook` と `act` を使用します。
  - 非同期処理には `waitFor` または `findBy*` を使用します。

### 3. テストケースの実装

- **命名と構造**:
  - `describe`: 対象モジュール名またはコンポーネント名。
  - `it`/`test`: 期待する振る舞いを表す日本語の文章（例: `it('バリデーションエラーが発生した場合、エラーメッセージを表示すること', ...)`）
- **ユーザー操作**:
  - `fireEvent` より `@testing-library/user-event` を優先します。
- **Playwright E2E**:
  - `playwright/.auth/` 内の事前認証状態（`user.json` または `admin.json`）を利用します。
  - `test.step('意味単位の処理', async () => { ... })` でステップを分割します。
  - ロケーター優先順位: `getByRole` → `getByLabel` / `getByPlaceholder` → `getByTestId` → CSS セレクター。
  - 待機処理は `expect(...).toBeVisible()` による要素可視性の検証を優先します。

### 4. テストの実行と検証

- **Unit / Integration**:
  ```bash
  npm test -- <テストファイルのパス>
  ```
- **Playwright E2E**:
  ```bash
  npm run test:e2e
  ```
- カバレッジを確認し、警告や未ハンドルの Promise 拒否が発生していないことを確認します。

### 5. レビューチェックリスト

- [ ] テストコード内に `console.log` が残っていないこと。
- [ ] `afterEach` でモックがクリーンアップされていること（`jest.clearAllMocks()` / `jest.restoreAllMocks()`）。
- [ ] スキップされたテスト（`test.skip`）には理由と追跡情報（チケット等）が記載されていること。
- [ ] 内部の実装詳細ではなく、ユーザーから見える振る舞いを検証していること。
