import pkg from 'address-rfc2821';
const { Address } = pkg;

/**
 * 使用 address-rfc2821 進行 RFC 5321 合規的 email 驗證
 * 並加上自定義的業務規則
 * 
 * 驗證：
 *    "test@123.com",          // ✅ 合法
 *    "email@valid.com",       // ✅ 合法
 *    "user@987.org",          // ✅ 合法
 *    "admin@domain.123",      // ❌ 禁止 (純數字 TLD)
 *    "contact@456.789",       // ❌ 禁止 (純數字 TLD)
 *    "user+tag@example.com",  // ❌ 禁止 (包含不允許的字符 +)
 *    "test user@example.com", // ❌ 禁止 (包含空格)
 *    "user@192.168.1.1",      // ❌ 禁止 (IP 地址)
 *    "invalid-email@256.256.256.256", // ❌ 禁止 (IP 地址)
 *    "user@[123.45.67.89]",   // ❌ 禁止 (IP 地址)
 * @param {string} email - 要驗證的 email 地址
 * @returns {boolean} - 是否為有效的 email
 */
export function isValidEmail(email) {
    if (!email || typeof email !== 'string') {
        return false;
    }

    try {
        // 嘗試解析 email 地址
        // Address 建構函數會自動處理有或沒有尖括號的格式
        const address = new Address(email);
        
        // 取得解析後的各部分
        const domain = address.host;
        const localPart = address.user;
        
        // 確保本地部分和域名都存在
        if (!localPart || !domain) {
            return false;
        }

        // 業務規則 1: 使用者名稱只能包含字母、數字、句點、連字號和底線
        const usernamePattern = /^[a-zA-Z0-9._-]+$/;
        if (!usernamePattern.test(localPart)) {
            return false;
        }

        // 業務規則 2: 禁止 IP 作為域名
        // IPv4 格式
        const ipv4Pattern = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;
        if (ipv4Pattern.test(domain)) {
            return false;
        }

        // IPv6 格式（在方括號中）
        // address-rfc2821 會自動移除方括號，所以檢查原始值
        if (address.original_host && 
            (address.original_host.startsWith('[') && address.original_host.endsWith(']'))) {
            return false;
        }

        // 業務規則 3: 檢查是否包含 localhost
        if (domain.toLowerCase() === 'localhost' || 
            domain.toLowerCase().endsWith('.localhost')) {
            return false;
        }

        // 業務規則 4: 禁止純數字的 TLD（頂級域名）
        const tldPattern = /\.(\d+)$/;
        if (tldPattern.test(domain)) {
            return false;
        }

        // 業務規則 5: 確保域名至少有一個點（二級域名）
        if (!domain.includes('.')) {
            return false;
        }

        return true;
    } catch (e) {
        // 解析失敗，不是有效的 email
        return false;
    }
}

/**
 * 取得規範化的 email 地址（移除尖括號等）
 * @param {string} email 
 * @returns {string|null} 規範化的 email 或 null（如果無效）
 */
export function normalizeEmail(email) {
    if (!email || typeof email !== 'string') {
        return null;
    }

    try {
        const address = new Address(email);
        
        // 檢查是否符合我們的業務規則
        if (!isValidEmail(email)) {
            return null;
        }

        // 返回規範化的格式 (user@host)
        return `${address.user}@${address.host}`;
    } catch (e) {
        return null;
    }
}

/**
 * 解析並驗證 email，返回詳細資訊
 * @param {string} email 
 * @returns {object|null} 解析結果或 null
 */
export function parseEmail(email) {
    if (!email || typeof email !== 'string') {
        return null;
    }

    try {
        const address = new Address(email);
        
        const result = {
            original: email,
            normalized: address.address(),
            local: address.user,
            domain: address.host,
            format: `<${address.user}@${address.host}>`,  // <user@host> 格式
            isValid: false
        };

        // 檢查業務規則
        result.isValid = isValidEmail(email);

        return result;
    } catch (e) {
        return null;
    }
}

/**
 * 批量驗證 email 地址
 * @param {string[]} emails 
 * @returns {object} 驗證結果
 */
export function validateEmails(emails) {
    const results = {
        valid: [],
        invalid: []
    };

    emails.forEach(email => {
        if (isValidEmail(email)) {
            results.valid.push(normalizeEmail(email));
        } else {
            results.invalid.push(email);
        }
    });

    return results;
}

// 默認導出所有函數
export default {
    isValidEmail,
    normalizeEmail,
    parseEmail,
    validateEmails
};