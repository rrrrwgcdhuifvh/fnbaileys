const chalk = require('chalk');

class Logger {
    static success(message) {
        console.log(chalk.green(`✅ ${message}`));
    }
    
    static error(message) {
        console.log(chalk.red(`❌ ${message}`));
    }
    
    static warning(message) {
        console.log(chalk.yellow(`⚠️  ${message}`));
    }
    
    static info(message) {
        console.log(chalk.cyan(`ℹ️  ${message}`));
    }
    
    static debug(message) {
        console.log(chalk.gray(`🔍 ${message}`));
    }
    
    static pairing(code) {
        console.log(chalk.green.bold(`\n🔑 Pairing Code: ${chalk.yellow.bold(code)}\n`));
    }
    
    static qr(qrCode) {
        console.log(chalk.cyan.bold('\n📱 QR Code generated, please scan!\n'));
    }
}

module.exports = Logger;
