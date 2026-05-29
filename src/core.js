const makeWASocket = require('@whiskeysockets/baileys').default;
const { DisconnectReason, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');
const pino = require('pino');
const chalk = require('chalk');

async function fnbaileysConnect(options = {}) {
    const { state, saveCreds } = await useMultiFileAuthState(options.authPath || './auth_info_baileys');
    
    const logger = pino({ 
        level: options.logLevel || 'silent',
        transport: options.debug ? {
            target: 'pino-pretty',
            options: { colorize: true }
        } : undefined
    });

    const sock = makeWASocket({
        version: [2, 3000, 1015901307],
        printQRInTerminal: options.printQRInTerminal !== false,
        browser: options.browser || ['FNBaileys', 'Chrome', '1.0.0'],
        auth: state,
        logger: logger,
        markOnlineOnConnect: options.markOnlineOnConnect !== false,
        generateHighQualityLinkPreview: true,
        getMessage: async (key) => {
            // Message store implementation
            return { conversation: 'Message not available' };
        }
    });

    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        if (qr) {
            console.log(chalk.cyan('📱 Scan QR Code to connect'));
        }
        
        if (connection === 'close') {
            const shouldReconnect = (lastDisconnect?.error instanceof Boom) &&
                lastDisconnect.error.output.statusCode !== DisconnectReason.loggedOut;
            
            console.log(chalk.yellow('⚠️ Connection closed, reconnecting...'));
            
            if (shouldReconnect) {
                await fnbaileysConnect(options);
            } else if (lastDisconnect.error.output.statusCode === DisconnectReason.loggedOut) {
                console.log(chalk.red('❌ Device logged out, please delete auth folder and reconnect'));
            }
        } else if (connection === 'open') {
            console.log(chalk.green('✅ Connected successfully!'));
            if (options.onConnected) options.onConnected(sock);
        }
    });

    sock.ev.on('creds.update', saveCreds);
    
    // Messages handler
    sock.ev.on('messages.upsert', async (m) => {
        if (options.onMessage) {
            await options.onMessage(m, sock);
        }
    });

    return sock;
}

module.exports = { fnbaileysConnect };
