import {handleNewsletterTransaction} from '@/libs/newsletter';

export async function POST(request: Request) {
  return handleNewsletterTransaction(request, 'unsubscribe');
}
