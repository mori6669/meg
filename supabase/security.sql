-- MEG Market Phase 6: explicit least-privilege grants.
-- Run after schema.sql, messaging.sql and payments.sql.
-- RLS controls row visibility; these grants additionally remove client-side mutation
-- privileges from wallet, order and message-ledger tables.
revoke insert, update, delete, truncate on public.wallet_accounts from anon, authenticated;
revoke insert, update, delete, truncate on public.wallet_transactions from anon, authenticated;
revoke insert, update, delete, truncate on public.orders from anon, authenticated;
grant select on public.wallet_accounts to authenticated;
grant select on public.wallet_transactions to authenticated;
grant select on public.orders to authenticated;

-- Messages and conversations are append-only from the application client.
revoke update, delete, truncate on public.messages from anon, authenticated;
revoke update, delete, truncate on public.conversations from anon, authenticated;

-- The checkout routine is the only client-callable path that changes wallet/order state.
revoke all on function public.purchase_product(uuid, uuid) from public, anon;
grant execute on function public.purchase_product(uuid, uuid) to authenticated;

-- Keep the wallet-creation trigger private to the database.
revoke all on function public.create_wallet_for_new_user() from public, anon, authenticated;
