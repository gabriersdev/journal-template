import crypto from 'crypto';

const algorithm = 'aes-256-cbc';
const validPhrase = (process.argv[2] || process.env.DECRYPTED_KEY || '').trim();

if (validPhrase.length < 1) {
  console.error('Usage: node scripts/generate-newsletter-keys.mjs "<validation-phrase>"');
  console.error('Or set DECRYPTED_KEY in the environment before running this script.');
  process.exit(1);
}

// Generate a random 32-byte secret key
const secretKey = crypto.randomBytes(32);
const hexSecretKey = secretKey.toString('hex');

// Generate an initialization vector
const iv = crypto.randomBytes(16);

// Encrypt the valid phrase
const cipher = crypto.createCipheriv(algorithm, secretKey, iv);
let encrypted = cipher.update(validPhrase, 'utf8', 'hex');
encrypted += cipher.final('hex');

// The public token includes the IV so it can be decrypted
// Format: iv:encrypted_payload
const publicToken = `${iv.toString('hex')}:${encrypted}`;

console.log();
console.log('Newsletter Security Keys Generation');
console.log();
console.log('Add the following values to your .env:');
console.log(`HASH_VALIDATION_TRANSACTION="${hexSecretKey}"`);
console.log(`NEXT_PUBLIC_HASH_VALIDATION_TRANSACTION="${publicToken}"`);
console.log(`DECRYPTED_KEY="${validPhrase}"`);
console.log();
