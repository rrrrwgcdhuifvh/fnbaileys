const makeWASocket = require('@whiskeysockets/baileys').default;
const { useMultiFileAuthState, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const pino = require('pino');
const readline = require('readline');
const chalk = require('chalk');

async function pairingCode(options = {}) {
    const phoneNumber = options.phoneNumber;
    
    if (!phoneNumber) {
        console.log(chalk.red('❌ Phone number required for pairing code!'));
        console.log(chalk.yellow('Example: +1234567890'));
        throw new Error('Phone number required');
    }

    const { state, saveCreds } = await useMultiFileAuthState(options.authPath || './auth_info_baileys');
    const { version } = await fetchLatestBaileysVersion();
    
    const logger = pino({ level: 'silent' });

    const sock = makeWASocket({
        version,
        printQRInTerminal: false,
        browser: options.browser || ['FNBaileys', 'Chrome', '1.0.0'],
        auth: state,
        logger: logger
    });

    return new Promise(async (resolve, reject) => {
        // Request pairing code
        if (!sock.authState.creds.registered) {
            setTimeout(async () => {
                try {
                    const code = await sock.requestPairingCode(phoneNumber);
                    console.log(chalk.green.bold('\n🔑 Your pairing code:'), chalk.yellow.bold(code));
                    console.log(chalk.cyan('\n📱 Enter this code in your WhatsApp:'));
                    console.log(chalk.cyan('   Settings > Linked Devices > Link a Device'));
                    console.log(chalk.cyan('   Or enter manually if prompted\n'));
                    
                    if (options.onPairingCode) {
                        options.onPairingCode(code);
                    }
                } catch (error) {
                    console.error(chalk.red('Failed to get pairing code:', error.message));
                    reject(error);
                }
            }, 3000);
        }

        sock.ev.on('connection.update', async (update) => {
            const { connection, lastDisconnect } = update;
            
            if (connection === 'open') {
                console.log(chalk.green('\n✅ Connected successfully with pairing code!'));
                resolve(sock);
            }
            
            if (connection === 'close') {
                if (lastDisconnect?.error?.output?.statusCode !== 401) {
                    console.log(chalk.yellow('⚠️ Reconnecting...'));
                    setTimeout(() => pairingCode(options), 5000);
                } else {
                    console.log(chalk.red('❌ Invalid phone number or expired pairing code'));
                    reject(new Error('Connection failed'));
                }
            }
        });

        sock.ev.on('creds.update', saveCreds);
    });
}

module.exports = { pairingCode };
