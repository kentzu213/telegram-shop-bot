const paymentService = require('../services/paymentService');
const messages = require('../utils/messages');
const { formatPrice } = require('../utils/keyboard');
const { Input } = require('telegraf');

module.exports = (bot) => {
    bot.command('nap', async (ctx) => {
        const text = ctx.message.text.split(' ');
        if (text.length < 2 || isNaN(text[1])) {
            return ctx.replyWithHTML(
                '💰 <b>NẠP SỐ DƯ</b>\n\n' +
                'Cách dùng: /nap [số tiền]\n' +
                'Ví dụ: /nap 50000\n\n' +
                '💡 Số tiền tối thiểu: 10.000đ'
            );
        }

        const amount = parseInt(text[1], 10);
        if (amount < 10000) {
            return ctx.reply('❌ Số tiền tối thiểu là 10.000đ');
        }

        const payment = paymentService.generatePayment(amount);

        const caption =
            `💰 <b>NẠP SỐ DƯ</b>\n\n` +
            `Quét mã QR để nạp ${formatPrice(amount)} vào tài khoản.\n\n` +
            `🏦 Quét mã QR để chuyển khoản\n` +
            `├ Số tiền: <b>${formatPrice(amount)}</b>\n` +
            `└ Nội dung CK: <code>${payment.paymentCode}</code>\n\n` +
            `⏳ Sau khi chuyển khoản, số dư sẽ được cập nhật tự động.`;

        const qrBuffer = await paymentService.fetchQRBuffer(payment.qrUrl);

        if (qrBuffer) {
            const inputFile = Input
                ? Input.fromBuffer(qrBuffer, 'vietqr.png')
                : { source: qrBuffer, filename: 'vietqr.png' };

            return ctx.replyWithPhoto(inputFile, {
                caption,
                parse_mode: 'HTML',
            });
        }

        const fallbackText =
            `${caption}\n\n` +
            `🏦 Ngân hàng: <b>${payment.bankName}</b>\n` +
            `💳 STK: <code>${payment.accountNumber}</code>\n` +
            `👤 Chủ TK: <b>${payment.accountName}</b>\n` +
            `🔗 Link QR: ${payment.qrUrl}`;

        return ctx.reply(fallbackText, {
            parse_mode: 'HTML',
        });
    });
};