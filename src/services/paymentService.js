const config = require('../config');
const { customAlphabet } = require('nanoid');

const generateId = customAlphabet('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 6);

const paymentService = {
    /**
     * Get available banks
     */
    getBanks() {
        const banks = [config.BANK];
        if (config.BANK2) banks.push(config.BANK2);
        return banks;
    },

    /**
     * Get bank by index (0 = BANK, 1 = BANK2)
     */
    getBank(index) {
        if (index === 1 && config.BANK2) return config.BANK2;
        return config.BANK;
    },

    /**
     * Generate unique payment code
     */
    generatePaymentCode() {
        return `CHUYEN KHOAN -${generateId()}`;
    },

    /**
     * Generate VietQR image URL
     */
    generateQRUrl(amount, content, bank = null) {
        const b = bank || config.BANK;
        const encodedContent = encodeURIComponent(content);
        const encodedName = encodeURIComponent(b.ACCOUNT_NAME);

        return (
            `https://img.vietqr.io/image/${b.BIN}-${b.ACCOUNT}-compact2.png` +
            `?amount=${amount}` +
            `&addInfo=${encodedContent}` +
            `&accountName=${encodedName}`
        );
    },

    /**
     * Fetch QR image buffer (follows VietQR redirects; returns null if SVG/unavailable)
     */
    async fetchQRBuffer(qrUrl, timeoutMs = 10000) {
        try {
            const res = await fetch(qrUrl, {
                redirect: 'follow',
                signal: AbortSignal.timeout(timeoutMs),
            });
            if (!res.ok) return null;

            const contentType = (res.headers.get('content-type') || '').toLowerCase();
            if (contentType.includes('svg')) return null;

            const arrayBuffer = await res.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);
            return buffer.length > 0 ? buffer : null;
        } catch {
            return null;
        }
    },

    /**
     * Generate full QR payment info
     */
    generatePayment(amount, bankIndex = 0) {
        const bank = this.getBank(bankIndex);
        const paymentCode = this.generatePaymentCode();
        const qrUrl = this.generateQRUrl(amount, paymentCode, bank);

        return {
            paymentCode,
            qrUrl,
            bankName: bank.NAME,
            accountNumber: bank.ACCOUNT,
            accountName: bank.ACCOUNT_NAME,
            amount,
        };
    },
};

module.exports = paymentService;