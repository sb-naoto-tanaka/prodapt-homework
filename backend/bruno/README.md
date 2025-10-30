# Bruno API Test Suite

このディレクトリには、医師予約システムのAPI仕様に基づいたBrunoテストケースが含まれています。

## テスト方針

テスト方針に従い、内部結合テストとして以下のテストケースを実装しています：

1. **正常系の主要テストケース**
2. **エラーケース（認証エラー、バリデーションエラー）**
3. **エッジケース（境界値、存在しないリソース）**

## ディレクトリ構造

```
bruno/
├── auth/                 # 認証関連テスト
│   ├── login-valid.bru
│   ├── login-invalid-email.bru
│   ├── login-invalid-password.bru
│   ├── login-missing-email.bru
│   ├── login-missing-password.bru
│   └── login-invalid-email-format.bru
│
├── doctors/              # 医師情報取得テスト
│   ├── get-doctor-valid.bru
│   ├── get-doctor-not-found.bru
│   └── get-doctor-invalid-id.bru
│
├── availability/         # 空きスロット取得テスト
│   ├── get-availability-valid.bru
│   ├── get-availability-missing-doctor-id.bru
│   ├── get-availability-missing-from.bru
│   └── get-availability-doctor-not-found.bru
│
├── availability-slots/   # 診療スケジュール設定テスト
│   ├── get-availability-slots.bru
│   ├── get-availability-slots-unauthorized.bru
│   ├── create-availability-slots.bru
│   └── create-availability-slots-invalid-weekday.bru
│
├── blocked-periods/      # 休診期間設定テスト
│   ├── get-blocked-periods.bru
│   ├── get-blocked-periods-unauthorized.bru
│   ├── create-blocked-period.bru
│   └── create-blocked-period-invalid-date.bru
│
├── appointments/         # 予約管理テスト
│   ├── get-appointments-public.bru
│   ├── create-appointment.bru
│   ├── create-appointment-missing-doctor-id.bru
│   ├── create-appointment-invalid-email.bru
│   ├── create-appointment-conflict.bru
│   ├── get-doctor-appointments.bru
│   ├── get-doctor-appointments-unauthorized.bru
│   ├── update-appointment.bru
│   ├── update-appointment-not-found.bru
│   ├── patch-appointment-status.bru
│   └── patch-appointment-status-unauthorized.bru
│
├── environments/         # 環境設定
│   └── Local.bru
│
├── auth-login.bru       # 認証（メインテスト）
└── bruno.json           # Bruno設定
```

## 実行方法

### 前提条件

1. バックエンドサーバーが起動していること（http://localhost:8010）
2. テスト用のDoctor データが存在すること

### 実行手順

1. **認証テストから開始** - `auth/login-valid.bru` または `auth-login.bru` を実行してJWTトークンを取得
2. **公開APIテスト** - 認証不要なテスト（doctors, availability, public appointments）を実行
3. **認証必要APIテスト** - JWTトークンが設定された状態で、医師用APIテストを実行

### 一括実行

```bash
cd backend
bru run bruno
```

## テストケース詳細

### Auth API テスト

- **正常系**: 有効な認証情報でのログイン
- **異常系**: 無効なメールアドレス、パスワード、必須フィールド不足、メール形式不正

### Doctors API テスト

- **正常系**: 有効な医師IDでの情報取得
- **異常系**: 存在しない医師ID、無効なID形式

### Availability API テスト

- **正常系**: 有効なパラメータでの空きスロット取得
- **異常系**: 必須パラメータ不足、存在しない医師ID

### Availability Slots API テスト

- **正常系**: 診療スケジュールの取得・作成
- **異常系**: 認証エラー、無効な曜日値

### Blocked Periods API テスト

- **正常系**: 休診期間の取得・作成
- **異常系**: 認証エラー、無効な日時形式

### Appointments API テスト

- **正常系**: 予約の取得・作成・更新・ステータス変更
- **異常系**: 認証エラー、必須フィールド不足、無効なメール形式、重複予約、存在しない予約

## 注意事項

- テストは Local 環境（http://localhost:8010）で実行されることを前提としています
- `authToken` 変数が認証テスト実行後に自動設定されます
- `appointmentId` 変数が予約作成テスト実行後に自動設定されます
- テストデータは実際のAPI仕様に基づいて設計されています