#!/usr/bin/env node

const { fnbaileysConnect } = require('./src/core');
const { pairingCode } = require('./src/pairing');
const { qrcodeConnect } = require('./src/qrcode');
const { platformDetect } = require('./utils/platform');
const chalk = require('chalk');

class FNBaileys {
    constructor(options = {}) {
        this.options = {
            pairingCode: options.pairingCode || false,
            qrcode: options.qrcode || false,
            browser: options.browser || ['FNBaileys', 'Chrome', '1.0.0'],
            printQRInTerminal: options.printQRInTerminal || true,
            markOnlineOnConnect: options.markOnlineOnConnect || true,
            generateHighQualityLinkPreview: options.generateHighQualityLinkPreview || true,
            ...options
        };
        
        this.sock = null;
        this.platform = platformDetect();
        
        console.log(chalk.green.bold(`
        ╔══════════════════════════════════════╗
        ║       ⚡ FNBaileys v1.0.0 ⚡        ║
        ║   Fast • Stable • No Delay         ║
        ║   Platform: ${this.platform.padEnd(20)}║
        ╚══════════════════════════════════════╝
        `));
    }

    async connect() {
        try {
            if (this.options.pairingCode) {
                return await pairingCode(this.options);
            } else if (this.options.qrcode) {
                return await qrcodeConnect(this.options);
            } else {
                return await fnbaileysConnect(this.options);
            }
        } catch (error) {
            console.error(chalk.red('❌ Connection failed:', error.message));
            throw error;
        }
    }

    async sendMessage(jid, content, options = {}) {
        if (!this.sock) throw new Error('Not connected yet');
        return await this.sock.sendMessage(jid, content, options);
    }

    async sendText(jid, text) {
        return await this.sendMessage(jid, { text });
    }

    async sendImage(jid, image, caption = '') {
        return await this.sendMessage(jid, { 
            image: image, 
            caption: caption 
        });
    }
}

module.exports = { FNBaileys, fnbaileysConnect, pairingCode, qrcodeConnect };
