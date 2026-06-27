/**
 * sign_device.js — 太卜AI 设备签名工具
 * =======================================
 * 
 * 用法（在你的电脑终端运行）:
 *   node sign_device.js <设备指纹>
 * 
 * 示例:
 *   node sign_device.js 7A3FB29C1D4E8F06
 * 
 * 输出:
 *   激活码（一行base64字符串）
 *   将此激活码发给用户，用户在 App 中输入即可解锁
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// === 配置 ===
// 私钥路径（默认与脚本同目录下的 keys/private_key.pem）
const PRIVATE_KEY_PATH = path.join(__dirname, 'keys', 'private_key.pem');

// === 主逻辑 ===
function main() {
  // 读取命令行参数
  const deviceFingerprint = process.argv[2];
  
  if (!deviceFingerprint) {
    console.error('❌ 用法: node sign_device.js <设备指纹>');
    console.error('   示例: node sign_device.js 7A3FB29C1D4E8F06');
    console.error('');
    console.error('📌 让用户打开 App → 在激活页面复制设备指纹发给你');
    process.exit(1);
  }

  // 验证指纹格式（16位十六进制）
  if (!/^[0-9A-Fa-f]{16}$/.test(deviceFingerprint.trim())) {
    console.error('❌ 设备指纹格式错误：应为 16 位十六进制字符');
    console.error('   例如: 7A3FB29C1D4E8F06');
    process.exit(1);
  }

  // 读取私钥
  if (!fs.existsSync(PRIVATE_KEY_PATH)) {
    console.error(`❌ 未找到私钥文件: ${PRIVATE_KEY_PATH}`);
    console.error('   请确保 keys/private_key.pem 存在');
    process.exit(1);
  }

  const privateKey = fs.readFileSync(PRIVATE_KEY_PATH, 'utf8');

  try {
    // RSA-SHA256 签名
    const sign = crypto.createSign('SHA256');
    sign.update(deviceFingerprint.trim().toUpperCase());
    const signature = sign.sign(privateKey, 'base64');

    console.log('');
    console.log('✅ 签名成功！');
    console.log('═══════════════════════════════════════════');
    console.log(`  设备指纹: ${deviceFingerprint.trim().toUpperCase()}`);
    console.log(`  激活码    ${signature}`);
    console.log('═══════════════════════════════════════════');
    console.log('');
    console.log('📱 将此激活码发给用户，让用户在 App 中输入即可解锁全部功能');
    console.log('');
  } catch (err) {
    console.error('❌ 签名失败:', err.message);
    process.exit(1);
  }
}

main();
