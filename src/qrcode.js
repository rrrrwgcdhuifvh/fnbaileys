const makeWASocket = require('@whiskeysockets/baileys').default;
const { useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');
const chalk = require('chalk');

async function qrcodeConnect(options = {}) {
    const { state, saveCreds } = await useMultiFileAuthState(options.authPath || './auth_info_baileys');
    
    const logger = pino({ level: 'silent' });

    const sock = makeWASocket({
        version: [2, 3000, 1015901307],
        printQRInTerminal: true,
        browser: options.browser || ['FNBaileys', 'Chrome', '1.0.0'],
        auth: state,
        logger: logger,
        markOnlineOnConnect: true,
        generateHighQualityLinkPreview: true
    });

    return new Promise((resolve, reject) => {
        // Real-time QR monitoring
        const qrInterval = setInterval(() => {
            if (sock.authState.creds.registered) {
                clearInterval(qrInterval);
            }
        }, 1000);

        sock.ev.on('connection.update', async (update) => {
            const { connection, lastDisconnect, qr } = update;
            
            if (qr) {
                console.clear();
                console.log(chalk.cyan.bold('\n╔════════════════════════════╗'));
                console.log(chalk.cyan.bold('║   SCAN QR CODE BELOW      ║'));
                console.log(chalk.cyan.bold('╚════════════════════════════╝\n'));
                
                if (options.onQR) {
                    options.onQR(qr);
                }
            }
            
            if (connection === 'open') {
                console.log(chalk.green('\n✅ QR Code scanned successfully! Connected.'));
                clearInterval(qrInterval);
                resolve(sock);
            }
            
            if (connection === 'close') {
                clearInterval(qrInterval);
                if (lastDisconnect?.error?.output?.statusCode !== 401) {
                    setTimeout(() => qrcodeConnect(options), 5000);
                } else {
                    reject(new Error('Logged out'));
                }
            }
        });

        sock.ev.on('creds.update', saveCreds);
    });
}

module.exports = { qrcodeConnect };
