# Doctor SaaS API - Bruno Collection

このディレクトリには、Doctor SaaS API の動作確認用Brunoテストコレクションが含まれています。

## セットアップ

1. [Bruno](https://www.usebruno.com/)をインストール
2. Brunoで `backend/bruno` ディレクトリを開く
3. 環境変数を設定（`environments/Local.bru`）

## 環境変数

```
baseUrl: http://localhost:8010
authToken: (ログイン後に自動設定)
```

## テスト実行順序

### 1. 認証
- `auth/login.bru` - ログインして認証トークンを取得

### 2. 基本情報
- `doctors/get-doctor.bru` - 医師情報の取得

### 3. 予約枠設定（認証必要）
- `availability-slots/get-slots.bru` - 予約枠の取得
- `availability-slots/create-slots.bru` - 予約枠の作成/更新

### 4. ブロック期間設定（認証必要）
- `blocked-periods/get-blocked-periods.bru` - ブロック期間の取得
- `blocked-periods/create-blocked-period.bru` - ブロック期間の作成

### 5. 予約管理
- `appointments/get-appointments-public.bru` - 予約一覧の取得（公開）
- `appointments/create-appointment.bru` - 予約の作成（公開）
- `appointments/get-doctor-appointments.bru` - 医師の予約一覧（認証必要）
- `appointments/update-appointment.bru` - 予約の更新（認証必要）
- `appointments/patch-appointment-status.bru` - 予約ステータスの更新（認証必要）

### 6. 予約可能時間照会
- `availability/get-availability.bru` - 医師の予約可能時間の取得

## APIエンドポイント一覧

### 認証
- `POST /auth/login` - ログイン

### 医師情報
- `GET /doctors/{doctor_id}` - 医師情報取得

### 予約枠設定
- `GET /availability-slots` - 予約枠取得（認証必要）
- `POST /availability-slots` - 予約枠作成/更新（認証必要）

### ブロック期間
- `GET /blocked-periods` - ブロック期間取得（認証必要）
- `POST /blocked-periods` - ブロック期間作成（認証必要）

### 予約管理
- `GET /appointments` - 予約一覧取得
- `POST /appointments` - 予約作成
- `GET /doctor/appointments` - 医師の予約一覧（認証必要）
- `PUT /appointments/{id}` - 予約更新（認証必要）
- `PATCH /appointments/{id}` - 予約ステータス更新（認証必要）

### 予約可能時間照会
- `GET /availability` - 医師の予約可能時間取得

## サンプルデータ

### ログイン
```json
{
  "email": "doctor@example.com",
  "password": "password123"
}
```

### 予約枠作成
```json
[
  {
    "weekday": 1,
    "start_time": "09:00:00",
    "end_time": "12:00:00",
    "slot_minutes": 30
  }
]
```

### 予約作成
```json
{
  "starts_at": "2024-11-15T10:30:00",
  "ends_at": "2024-11-15T11:00:00",
  "patient_name": "田中太郎",
  "patient_email": "tanaka@example.com"
}
```

## 注意事項

1. **認証が必要なAPI**は、先に `auth/login.bru` を実行してトークンを取得する
2. **appointmentId変数**は `appointments/create-appointment.bru` 実行時に自動設定される
3. **サーバーの起動**を確認してからテストを実行する
4. **テストデータ**は適宜変更して使用する

## トラブルシューティング

- **401 Unauthorized**: `auth/login.bru`を実行して認証トークンを取得
- **404 Not Found**: URLやパラメータを確認
- **422 Validation Error**: リクエストボディの形式を確認
- **500 Internal Server Error**: サーバーログを確認