const { execSync } = require('child_process');
const os = require('os');
const chalk = require('chalk');
const fs = require('fs');

// Script ini jalan otomatis setelah npm install (postinstall)
function installDependencies() {
    const platform = os.platform();
    const isTermux = fs.existsSync('/data/data/com.termux/files/usr/bin/pkg');
    
    console.log(chalk.cyan('\n📦 FNBaileys - Checking dependencies...\n'));
    
    const depPackages = [
        'sharp',
        'jimp',
        'ffmpeg-static',
        'fluent-ffmpeg',
        'ytdl-core',
        'node-webpmux',
        'color',
        'qrcode-terminal'
    ];
    
    // Cek dan install dependencies yang belum ada
    depPackages.forEach(pkg => {
        try {
            require.resolve(pkg);
            console.log(chalk.green(`✅ ${pkg} - Already installed`));
        } catch (e) {
            console.log(chalk.yellow(`⬇️  Installing ${pkg}...`));
            try {
                execSync(`npm install ${pkg} --save`, { 
                    stdio: 'inherit',
                    cwd: process.cwd()
                });
                console.log(chalk.green(`✅ ${pkg} - Installed`));
            } catch (err) {
                console.log(chalk.red(`⚠️  ${pkg} - Failed to install (optional)`));
            }
        }
    });

    // Install platform-specific packages
    if (isTermux) {
        console.log(chalk.cyan('\n📱 Termux F-Droid detected! Installing optimizations...\n'));
        
        try {
            // Install ffmpeg untuk Termux
            execSync('pkg install ffmpeg -y', { stdio: 'inherit' });
            console.log(chalk.green('✅ FFmpeg installed for Termux'));
            
            // Install libwebp
            execSync('pkg install libwebp -y', { stdio: 'inherit' });
            console.log(chalk.green('✅ libwebp installed for Termux'));
            
            // Install sharp dependencies
            execSync('pkg install binutils build-essential python -y', { stdio: 'inherit' });
            console.log(chalk.green('✅ Sharp dependencies installed'));
            
        } catch (error) {
            console.log(chalk.yellow('⚠️  Some Termux packages may not be installed'));
        }
    } else if (platform === 'linux') {
        console.log(chalk.cyan('\n🐧 Linux detected! Installing dependencies...\n'));
        
        try {
            execSync('which apt-get && sudo apt-get install ffmpeg -y || true', { stdio: 'inherit' });
            execSync('which yum && sudo yum install ffmpeg -y || true', { stdio: 'inherit' });
        } catch (error) {
            // Silent fail
        }
    }

    console.log(chalk.green.bold('\n✨ FNBaileys installation complete!\n'));
    console.log(chalk.cyan('Usage example:'));
    console.log(chalk.white(`
    const { FNBaileys } = require('fnbaileys');

    const bot = new FNBaileys({
        pairingCode: true,
        phoneNumber: '+1234567890'
    });

    bot.connect().then(sock => {
        console.log('Connected!');
    });
    `));
}

// Run installer
if (require.main === module) {
    installDependencies();
}

module.exports = { installDependencies };
