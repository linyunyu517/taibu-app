/**
 * license.ts — 太卜AI 设备绑定许可证验证
 *
 * 功能：
 * 1. getDeviceFingerprint() — 采集当前设备唯一标识
 * 2. verifyLicense() — 用公钥验证 RSA 签名激活码
 * 3. isDeviceActivated() — 完整验证流程
 *
 * 原理：
 * - 开发者在电脑上用私钥对用户设备指纹签名
 * - App 用内置公钥验证签名是否匹配当前设备
 * - 签名绑定了一台设备 → 无法分享
 */

import { sha256 } from 'js-sha256';

// ============================================================
// 公钥（内置在 App 中）
// 对应 keys/private_key.pem 的私钥
// 生成方式: openssl rsa -pubout -in private_key.pem -out public_key.pem
// ============================================================
export const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA4BClPxzUOQe+6ju8KimK
oZeHm+BmUWkBa8swe8eAm1xg+IlFKFakWYSRVo9KqnB2vvrRu8LF/jskSruF76qz
iGBg9T5X/awOXK3VbdRMDNFB3I/J0aWj84w3GIMzgB2w1mLt705TVq8EP0x4yHQe
+1Qdbd1B1rWBkSvKi2vlJxEKSHeYyypztzZF1szX47lSTxr9zRJeEFVO/pZ28vt6
+csr8TIuAIYgpx7XQFyoU0KgGHP3ZPO8c1eRSKGAtnWN40LvG/X8HqSZtoodVE+F
nRRNI2blwL4Exr5ue9A+w10Pnvx+dUJgvDCnXwFU9zV/AKLzp1qnejo8y6W+US2+
jwIDAQAB
-----END PUBLIC KEY-----`;

// ============================================================
// 设备指纹采集
// ============================================================
let cachedFingerprint: string | null = null;

/**
 * 获取当前设备的唯一指纹
 *
 * 采集以下信息组合后做 SHA256：
 * - Android ID（重置出厂前唯一）
 * - 设备型号
 * - 设备品牌
 *
 * @returns 16 位十六进制指纹（全大写）
 */
export async function getDeviceFingerprint(): Promise<string> {
  if (cachedFingerprint) return cachedFingerprint;

  try {
    const DeviceInfo = require('react-native-device-info');

    const androidId = await DeviceInfo.getAndroidId();
    const model = await DeviceInfo.getModel();
    const brand = await DeviceInfo.getBrand();
    const uniqueId = await DeviceInfo.getUniqueId();

    // 组合 + 哈希
    const raw = `${androidId}|${model}|${brand}|${uniqueId}`;
    const hash = sha256(raw).toUpperCase();

    // 取前 16 位作为设备指纹（足够唯一）
    cachedFingerprint = hash.substring(0, 16);
    return cachedFingerprint;
  } catch (error) {
    // fallback: 使用时间戳+随机数（不太稳定但至少有个值）
    console.warn('Device fingerprint fallback:', error);
    const fallback = sha256(String(Date.now()) + String(Math.random())).toUpperCase().substring(0, 16);
    return fallback;
  }
}

// ============================================================
// RSA 签名验证（纯 JS，无 Node crypto 依赖）
// ============================================================

/**
 * hex 字符串转 base64
 */
function hexToBase64(hex: string): string {
  // 每两位 hex 对应一个字节
  const bytes: number[] = [];
  for (let i = 0; i < hex.length; i += 2) {
    bytes.push(parseInt(hex.substring(i, i + 2), 16));
  }
  // 将字节数组转为二进制字符串（适用于 jsrsasign 内部）
  return btoa(String.fromCharCode(...bytes));
}

/**
 * base64 转 hex
 */
function base64ToHex(base64: string): string {
  const binaryStr = atob(base64);
  let hex = '';
  for (let i = 0; i < binaryStr.length; i++) {
    const byte = binaryStr.charCodeAt(i);
    hex += byte.toString(16).padStart(2, '0');
  }
  return hex;
}

/**
 * 验证激活码是否匹配当前设备
 *
 * @param activationCode 用户输入的激活码（base64 编码的 RSA 签名）
 * @param deviceFingerprint 当前设备指纹
 * @returns true=验证通过 / false=无效
 */
export function verifyLicense(activationCode: string, deviceFingerprint: string): boolean {
  try {
    // 使用 jsrsasign 库进行 RSA 验证
    const jsrsasign = require('jsrsasign');

    // 解析公钥
    const pubKey = jsrsasign.KEYUTIL.getKey(PUBLIC_KEY);

    // 创建签名验证器
    const sig = new jsrsasign.KJUR.crypto.Signature({ alg: 'SHA256withRSA' });
    sig.init(pubKey);
    sig.updateString(deviceFingerprint.toUpperCase());

    // 验证签名
    const sigHex = base64ToHex(activationCode.trim());
    const isValid = sig.verify(sigHex);

    return isValid;
  } catch (error) {
    console.warn('License verification error:', error);
    return false;
  }
}

// ============================================================
// 完整验证流程
// ============================================================

export interface VerificationResult {
  /** 是否通过验证 */
  valid: boolean;
  /** 设备指纹（用于显示给用户） */
  fingerprint: string;
  /** 错误信息（如有） */
  error?: string;
}

/**
 * 验证用户输入的激活码是否匹配当前设备
 * 这是完整的验证入口
 */
export async function verifyAndUnlock(activationCode: string): Promise<VerificationResult> {
  // 1. 获取设备指纹
  const fingerprint = await getDeviceFingerprint();

  // 2. 基本格式检查
  if (!activationCode || activationCode.trim().length < 20) {
    return {
      valid: false,
      fingerprint,
      error: '激活码格式不正确，请检查后重试',
    };
  }

  // 3. RSA 签名验证
  const isValid = verifyLicense(activationCode.trim(), fingerprint);

  if (isValid) {
    return { valid: true, fingerprint };
  } else {
    return {
      valid: false,
      fingerprint,
      error: '激活码与设备不匹配。此激活码可能已绑定到其他设备。',
    };
  }
}
