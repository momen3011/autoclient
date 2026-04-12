import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export async function POST(request) {
  const { userId } = await request.json()

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      subscription_data: {
        trial_period_days: 30
      },
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: 'RDVPro Solo',
              description: 'Gestion de RDV en ligne — rdvpro.space',
            },
            unit_amount: 2900,
            recurring: { interval: 'month' }
          },
          quantity: 1,
        }
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?canceled=true`,
      metadata: { userId }
    })

    return Response.json({ url: session.url })
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }
}