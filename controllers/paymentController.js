import Stripe from "stripe";
import Order from "../models/OrderModel.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const createSession = async (req, res) => {
    try {
        const { restaurantName, price } = req.body;
        const userId = req.session.user.id;

        const order = await Order.create({
            amount: price,
            userId: userId,
            status: 'pending'
        });

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            mode: "payment",
            line_items: [{
                price_data: {
                    currency: "usd",
                    product_data: { name: restaurantName || "Premium Listing" },
                    unit_amount: Math.round(parseFloat(price) * 100),
                },
                quantity: 1,
            }],
            success_url: `${req.protocol}://${req.get('host')}/payment/payment-success`,
            cancel_url: `${req.protocol}://${req.get('host')}/payment/payment-cancel`,
        });

        await order.update({ stripeSessionId: session.id });

        res.json({ url: session.url });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const handleWebhook = async (req, res) => {
    const event = req.body;

    if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        // Обновляем статус заказа в БД
        await Order.update(
            { status: 'paid' },
            { where: { stripeSessionId: session.id } }
        );
    }
    res.json({ received: true });
};