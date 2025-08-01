# email-addr-rfc5321

RFC 5321 合規的 email 驗證模組，並加入自定義業務規則。

## 使用方式

```js
// ES6 具名匯入
import { isValidEmail, normalizeEmail, parseEmail, validateEmails } from 'email-addr-rfc5321';

// 或使用預設匯入
import emailValidator from 'email-addr-rfc5321';

// 驗證單一 email
const isValid = isValidEmail('test@example.com');
console.log(isValid); // true

// 規範化 email（移除尖括號、空白等）
const normalized = normalizeEmail('<user@example.com>');
console.log(normalized); // 'user@example.com'

// 解析 email 詳細資訊
const parsed = parseEmail('user@example.com');
console.log(parsed);
// {
//   original: 'user@example.com',
//   normalized: 'user@example.com',
//   local: 'user',
//   domain: 'example.com',
//   format: '<user@example.com>',
//   isValid: true
// }

// 批量驗證
const result = validateEmails([
  'valid@example.com',
  'invalid@domain.123',
  '<wrapped@example.com>'
]);
console.log(result);
// {
//   valid: ['valid@example.com', 'wrapped@example.com'],
//   invalid: ['invalid@domain.123']
// }
```

## 驗證規則

### 符合 RFC 5321 標準

- 支援標準 email 格式
- 支援尖括號格式：`<user@example.com>`

### 自定義業務規則

1. **使用者名稱限制**
   - 只允許字母 (a-z, A-Z)、數字 (0-9)、句點 (.)、連字號 (-) 和底線 (_)
   - ❌ `user+tag@example.com` (包含 +)
   - ❌ `test user@example.com` (包含空格)
   - ❌ `user@#$%@example.com` (包含特殊字符)
   - ✅ `test_user@example.com`
   - ✅ `user.name@example.com`
   - ✅ `user-123@example.com`

2. **禁止 IP 地址作為域名**
   - ❌ `user@192.168.1.1`
   - ❌ `user@[123.45.67.89]`
   - ❌ `user@[2001:db8::1]`

3. **禁止 localhost**
   - ❌ `test@localhost`
   - ❌ `admin@test.localhost`

4. **禁止純數字的頂級域名（TLD）**
   - ❌ `admin@domain.123`
   - ❌ `contact@456.789`
   - ✅ `test@123.com` (數字開頭但非純數字 TLD)

5. **必須包含至少一個點（二級域名）**
   - ❌ `test@example`
   - ✅ `test@example.com`

## 執行範例

```bash
cd lib/email-addr-rfc5321
node example.js
```

## API 文件

### `isValidEmail(email: string): boolean`
驗證 email 是否合法。

### `normalizeEmail(email: string): string | null`
規範化 email 地址，移除尖括號、空白等。若 email 無效則返回 null。

### `parseEmail(email: string): object | null`
解析 email 並返回詳細資訊，若無效則返回 null。

### `validateEmails(emails: string[]): { valid: string[], invalid: string[] }`
批量驗證多個 email 地址。

## 相依套件

- `address-rfc2821`: RFC 2821/5321 email 地址解析器