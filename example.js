import { isValidEmail, normalizeEmail, parseEmail, validateEmails } from './index.js';

// 測試用例
const testEmails = [
    // 基本測試
    "test@123.com",                      // ✅ 
    "email@valid.com",                   // ✅ 
    "user@987.org",                      // ✅ 
    "admin@domain.123",                  // ❌ 純數字 TLD
    "contact@456.789",                   // ❌ 純數字 TLD
    "admin@site.77",                     // ❌ 純數字 TLD
    "info@sub.987",                      // ❌ 純數字 TLD
    "willim&&=8888@hmail.com",           // ❌ 使用者名稱:只允許字母 (a-z, A-Z)、數字 (0-9)、句點 (.)、連字號 (-) 和底線 (_)

    // IP 測試
    "user@192.168.1.1",                  // ❌ IPv4
    "invalid-email@256.256.256.256",     // ❌ IPv4
    "user@[123.45.67.89]",               // ❌ IPv6 格式
    "user@[2001:db8::1]",                // ❌ IPv6
    
    // Localhost 測試
    "test@localhost",                    // ❌ localhost
    "admin@test.localhost",              // ❌ .localhost
    
    // RFC 5321 格式
    "<user@example.com>",                // ✅ 尖括號格式
    "user@example.com",                  // ✅ 無尖括號
    "user+tag@example.com",              // ✅ 加號
    "test.email@example.com",            // ✅ 點號
    "test_email@example.com",            // ✅ 底線
    '"test user"@example.com',           // ✅ 引號字串
    
    // 無效格式
    "test@",                             // ❌ 沒有域名
    "@example.com",                      // ❌ 沒有本地部分
    "test@@example.com",                 // ❌ 雙 @
    "test@example",                      // ❌ 沒有 TLD（我們的規則）
    "<>",                                // ❌ 空地址（null sender）
];

console.log('=== Email 驗證測試 ===');
testEmails.forEach(email => {
    const result = isValidEmail(email);
    console.log(`${email.padEnd(40)} ${result ? '✅' : '❌'}`);
});

// 測試規範化功能
console.log('\n=== Email 規範化測試 ===');
const emailsToNormalize = [
    "<test@example.com>",
    "Test@Example.COM",
    "  user@domain.com  ",
    "<user+tag@example.com>",
];

emailsToNormalize.forEach(email => {
    const normalized = normalizeEmail(email);
    console.log(`${email.padEnd(30)} → ${normalized || 'Invalid'}`);
});

// 測試詳細解析
console.log('\n=== Email 解析測試 ===');
const emailsToParse = [
    "user@example.com",
    "<admin@company.org>",
    "test@invalid.123",
];

emailsToParse.forEach(email => {
    const parsed = parseEmail(email);
    if (parsed) {
        console.log(`\nEmail: ${email}`);
        console.log(`  Normalized: ${parsed.normalized}`);
        console.log(`  Local Part: ${parsed.local}`);
        console.log(`  Domain: ${parsed.domain}`);
        console.log(`  Format: ${parsed.format}`);
        console.log(`  Valid: ${parsed.isValid ? '✅' : '❌'}`);
    }
});

// 測試批量驗證
console.log('\n=== 批量驗證測試 ===');
const batchEmails = [
    // RFC 5321 格式
    "<user@example.com>",                // ✅ 尖括號格式
    "user@example.com",                  // ✅ 無尖括號
    "user+tag@example.com",              // ✅ 加號
    "test.email@example.com",            // ✅ 點號
    "test_email@example.com",            // ✅ 底線
    '"test user"@example.com',           // ✅ 引號字串

    "valid1@example.com",
    "valid2@test.org",
    "invalid@domain.123",
    "bad@@format.com",
    "<wrapped@example.com>",
];

const batchResult = validateEmails(batchEmails);
console.log('Valid emails:', batchResult.valid);
console.log('Invalid emails:', batchResult.invalid);