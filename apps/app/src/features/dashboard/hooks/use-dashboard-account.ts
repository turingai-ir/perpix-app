import { useActiveSubscription } from "@/features/pricing";
import { useUser } from "@/features/user";
import { useWallet, useWalletTransactions } from "@/features/wallet";
import type {
  SchemaWalletAnswerBody,
  SchemaTransactionsAnswerBody,
  SchemaProfileBody,
  SchemaSubscriptionBody,
} from "@/shared/api";

export function useDashboardAccount() {
  const userState = useUser();
  const walletState = useWallet();
  const subscriptionState = useActiveSubscription();
  const captionSubscriptionState = useActiveSubscription(true, "caption");
  const transactionsState = useWalletTransactions({ limit: 3 });

  return {
    subscription: subscriptionState.data as unknown as
      | SchemaSubscriptionBody
      | undefined,
    captionSubscription: captionSubscriptionState.data as unknown as
      | SchemaSubscriptionBody
      | undefined,
    subscriptionState,
    transactions: (
      transactionsState.data as unknown as
        | SchemaTransactionsAnswerBody
        | undefined
    )?.transactions,
    transactionsState,
    user: userState.data as unknown as SchemaProfileBody | undefined,
    userState,
    wallet: walletState.data as unknown as SchemaWalletAnswerBody | undefined,
    walletState,
  };
}
