import crypto from 'crypto';
import moment from 'moment';
import 'moment/locale/pt-br';
import {NextResponse} from 'next/server';
import {appConfigs} from '@/resources/resources';

type NewsletterAction = 'subscribe' | 'unsubscribe';

const ACTION_CONFIG: Record<
  NewsletterAction,
  {
    endpointEnv: 'NEWSLETTER_ENDPOINT' | 'UNSUBSCRIBE_NEWSLETTER_ENDPOINT';
    contextLabel: string;
    failureMessage: string;
    logLabel: string;
  }
> = {
  subscribe: {
    endpointEnv: 'NEWSLETTER_ENDPOINT',
    contextLabel: 'Newsletter subscription request',
    failureMessage: 'Failed to subscribe',
    logLabel: 'Newsletter subscription error:',
  },
  unsubscribe: {
    endpointEnv: 'UNSUBSCRIBE_NEWSLETTER_ENDPOINT',
    contextLabel: 'Newsletter unsubscription request',
    failureMessage: 'Failed to unsubscribe',
    logLabel: 'Newsletter unsubscription error:',
  },
};

function verifyTransactionHash(hash: string, secretKeyHex: string, expectedPhrase: string): boolean {
  const [ivHex, encryptedHex] = hash.split(':');
  if (!ivHex || !encryptedHex) {
    return false;
  }

  const iv = Buffer.from(ivHex, 'hex');
  const secretKey = Buffer.from(secretKeyHex, 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', secretKey, iv);

  let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted === expectedPhrase;
}

export async function handleNewsletterTransaction(
  request: Request,
  action: NewsletterAction
): Promise<NextResponse> {
  const config = ACTION_CONFIG[action];

  try {
    const {email, hash} = await request.json();

    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        {error: 'Email is required'},
        {status: 400}
      );
    }

    if (!hash || typeof hash !== 'string') {
      return NextResponse.json(
        {error: 'Invalid transaction: Hash is missing'},
        {status: 403}
      );
    }

    const secretKeyHex = process.env.HASH_VALIDATION_TRANSACTION;
    const keyDecrypted = process.env.DECRYPTED_KEY;

    if (!secretKeyHex) {
      console.error('HASH_VALIDATION_TRANSACTION is not defined in environment variables');
      return NextResponse.json(
        {error: 'Internal Server Error: Missing security configuration'},
        {status: 500}
      );
    }

    if (!keyDecrypted) {
      console.error('DECRYPTED_KEY is not defined in environment variables');
      return NextResponse.json(
        {error: 'Internal Server Error: Missing security configuration'},
        {status: 500}
      );
    }

    try {
      const isValid = verifyTransactionHash(hash, secretKeyHex, keyDecrypted);
      if (!isValid) {
        throw new Error('Invalid transaction signature');
      }
    } catch (err) {
      console.error('Validation failed:', err);
      return NextResponse.json(
        {error: 'Forbidden: Invalid transaction'},
        {status: 403}
      );
    }

    const endpoint = process.env[config.endpointEnv];

    if (!endpoint) {
      console.error(`${config.endpointEnv} is not defined in environment variables`);
      return NextResponse.json(
        {error: 'Internal Server Error: Missing configuration'},
        {status: 500}
      );
    }

    moment.locale(appConfigs.locale.toLowerCase());
    const timestamp = moment().format(appConfigs['datetime-format']);

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        context: `[${appConfigs['app-name']}] - ${config.contextLabel} - ${timestamp}`,
        email,
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        {error: config.failureMessage},
        {status: response.status}
      );
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      data = {success: true};
    }

    return NextResponse.json(data, {status: 200});
  } catch (error) {
    console.error(config.logLabel, error);
    return NextResponse.json(
      {error: 'Internal Server Error'},
      {status: 500}
    );
  }
}
