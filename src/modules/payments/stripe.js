import Stripe from 'stripe';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';

// Stripe er sathe kotha bola shudhu ei file e. Baki code Stripe er kichu jane na.
const stripe = new Stripe(env.stripeSecretKey);

// Stripe ke taka poisha te dite hoy (BDT te 1 taka = 100 poisha).
const POISHA_PER_TAKA = 100;

export const toPoisha = (taka) => taka * POISHA_PER_TAKA;

// Checkout page banai. Customer ke ei page e pathabo, card number amader server e ashe na.
export async function createCheckoutSession({ tranId, amount, title, email, successUrl, cancelUrl }) {
  try {
    return await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: { currency: 'bdt', unit_amount: toPoisha(amount), product_data: { name: title } },
        },
      ],
      // Amader nijer tranId, pore confirm er shomoy mele dekhbo.
      client_reference_id: tranId,
      customer_email: email,
      success_url: successUrl,
      cancel_url: cancelUrl,
    });
  } catch (error) {
    // Key ba request body log e rakhi na, shudhu karon.
    console.error('Stripe session create failed:', error.message);
    throw new AppError(502, 'Payment gateway is not available');
  }
}

// Redirect er upor bishshas nei, tai Stripe er kach theke session ta nije ene dekhi.
export async function retrieveCheckoutSession(sessionId) {
  try {
    return await stripe.checkout.sessions.retrieve(sessionId);
  } catch (error) {
    console.error('Stripe session retrieve failed:', error.message);
    throw new AppError(502, 'Payment gateway is not available');
  }
}
