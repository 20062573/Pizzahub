const nodemailer = require("nodemailer");

// Create email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Common function to send email
const sendEmail = async (to, subject, html) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || `PizzaHub <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
};

// Create simple order ID
const getOrderId = (order) => {
  return order._id.toString().slice(-8).toUpperCase();
};

// Order confirmation email
exports.sendOrderConfirmationEmail = async (email, name, order) => {
  try {
    const orderId = getOrderId(order);

    const items = order.items
      .map(
        (item) => `
        <li>
          ${item.pizzaName} - ${item.size} - Qty: ${item.quantity}
          - $${(item.unitPrice * item.quantity).toFixed(2)}
        </li>
      `
      )
      .join("");

    const html = `
      <h2>PizzaHub - Order Confirmed</h2>

      <p>Hi ${name},</p>

      <p>Your order has been received and is being prepared.</p>

      <p><strong>Order ID:</strong> #${orderId}</p>
      <p><strong>Estimated Delivery:</strong> Around 45 minutes</p>

      <h3>Order Items</h3>
      <ul>
        ${items}
      </ul>

      <h3>Payment Summary</h3>
      <p>Subtotal: $${order.pricing.subtotal.toFixed(2)}</p>
      <p>Delivery Fee: $${order.pricing.deliveryFee.toFixed(2)}</p>
      <p>Tax: $${order.pricing.tax.toFixed(2)}</p>
      <p><strong>Total: $${order.pricing.total.toFixed(2)}</strong></p>

      <p>Thank you for ordering from PizzaHub.</p>
    `;

    await sendEmail(email, `Order Confirmed #${orderId}`, html);

    console.log("Order confirmation email sent to:", email);
  } catch (error) {
    console.error("Order confirmation email failed:", error.message);
  }
};

// Order delivered email
exports.sendOrderDeliveredEmail = async (email, name, order) => {
  try {
    const orderId = getOrderId(order);

    const html = `
      <h2>PizzaHub - Order Delivered</h2>

      <p>Hi ${name},</p>

      <p>Your order has been delivered successfully.</p>

      <p><strong>Order ID:</strong> #${orderId}</p>
      <p><strong>Delivered At:</strong> ${new Date().toLocaleString()}</p>

      <p><strong>Total Paid:</strong> $${order.pricing.total.toFixed(2)}</p>

      <p>Thank you for choosing PizzaHub. We hope you enjoy your pizza.</p>
    `;

    await sendEmail(email, `Order Delivered #${orderId}`, html);

    console.log("Delivery email sent to:", email);
  } catch (error) {
    console.error("Delivery email failed:", error.message);
  }
};