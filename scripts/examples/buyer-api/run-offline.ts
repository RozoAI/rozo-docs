// Offline walk-through: quote, confirm, create, read. Run: node run-offline.ts
// It talks to the in-memory mock only. No key, no network, no funds.

import { BuyerClient } from './client.ts';
import { buyGiftCardWithStellarUsdc, giftProgress, transferProgress, transferWithStellarUsdc } from './flows.ts';
import { MOCK_APP_ID, MOCK_BUYER_BEARER, MOCK_ORDERS_KEY, MOCK_PACKAGE_ID, MOCK_PRODUCT_ID, MockServer } from './mock-server.ts';

const server = new MockServer();
const client = new BuyerClient(server.transport, { ordersKey: MOCK_ORDERS_KEY, buyerBearer: MOCK_BUYER_BEARER });
// A real integration shows the summary to the user and waits for an explicit yes.
const confirm = async (summary: Record<string, string>) => {
  console.log('  ask the user to confirm:', summary);
  return true;
};

console.log('1. Wallet transfer, paid with Stellar USDC (Orders key)');
const transfer = await transferWithStellarUsdc(client, {
  appId: MOCK_APP_ID, orderId: 'demo-transfer-0001', amount: '10.00',
  destination: { chainId: '8453', tokenSymbol: 'USDC', receiverAddress: '0x0000000000000000000000000000000000000001' },
  confirm, now: server.now,
});
if (transfer.outcome !== 'awaiting_payment') throw new Error(`unexpected outcome ${transfer.outcome}`);
console.log('  show to the payer:', transfer.instructions);
for (const status of ['payment_payin_completed', 'payment_payout_completed']) {
  server.setPaymentStatus(transfer.payment.id, status);
  console.log(`  ${status} ->`, transferProgress(await client.getPayment(transfer.payment.id)));
}

console.log('2. Gift card, paid with Stellar USDC (buyer credential)');
const gift = await buyGiftCardWithStellarUsdc(client, {
  productId: MOCK_PRODUCT_ID, packageId: MOCK_PACKAGE_ID, idempotencyKey: 'demo-gift-0001', confirm, now: server.now,
});
if (gift.outcome !== 'awaiting_payment') throw new Error(`unexpected outcome ${gift.outcome}`);
console.log('  show to the payer:', gift.instructions);
server.giftPayinConfirmed(gift.order.order_id);
console.log('  payment received ->', giftProgress(await client.getGiftOrder(gift.order.order_id)));
server.giftReadyToClaim(gift.order.order_id);
console.log('  ready to claim ->', giftProgress(await client.getGiftOrder(gift.order.order_id)));
console.log('Done. The mock sent nothing anywhere.');
