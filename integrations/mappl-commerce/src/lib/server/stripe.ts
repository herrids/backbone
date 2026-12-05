import "server-only";
import Stripe from "stripe";
import { ShopError } from "@/lib/commerce/rules";
let instance: Stripe | undefined;
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY)
    throw new ShopError(
      "Die Zahlungsabwicklung ist noch nicht eingerichtet.",
      503,
    );
  return (instance ??= new Stripe(process.env.STRIPE_SECRET_KEY, {
    maxNetworkRetries: 2,
    timeout: 20000,
  }));
}
