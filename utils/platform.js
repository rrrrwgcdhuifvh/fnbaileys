const os = require('os');
const fs = require('fs');

function platformDetect() {
    const platform = os.platform();
    const isTermux = fs.existsSync('/data/data/com.termux/files/usr/bin/pkg');
    
    if (isTermux) return 'termux-fdroid';
    if (platform === 'linux') return 'linux';
    if (platform === 'darwin') return 'macos';
    if (platform === 'win32') return 'windows';
    return platform;
}

function getPlatformConfig() {
    const platform = platformDetect();
    
    const configs = {
        'termux-fdroid': {
            ffmpeg: 'pkg install ffmpeg -y',
            webp: 'pkg install libwebp -y',
            nodeVersion: '>=14',
            optimization: true
        },
        'linux': {
            ffmpeg: 'apt-get install ffmpeg -y || yum install ffmpeg -y',
            nodeVersion: '>=14',
            optimization: false
        },
        'windows': {
            ffmpeg: 'choco install ffmpeg -y || winget install ffmpeg',
            nodeVersion: '>=14',
            optimization: false
        },
        'macos': {
            ffmpeg: 'brew install ffmpeg',
            nodeVersion: '>=14',
            optimization: false
        }
    };
    
    return configs[platform] || configs['linux'];
}

module.exports = { platformDetect, getPlatformConfig };
