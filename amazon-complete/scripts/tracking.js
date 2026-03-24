import { getOrder } from '../data/orders.js';
import { getProduct } from '../data/products.js';
import { cart } from '../data/cart.js';
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';

// Update cart quantity
let total = 0;
cart.forEach((item) => { total += item.quantity; });
const cartQty = document.querySelector('.js-cart-quantity');
if (cartQty) cartQty.innerHTML = total;

// Parse URL params
const params = new URLSearchParams(window.location.search);
const orderId = params.get('orderId');
const productId = params.get('productId');

const order = getOrder(orderId);
const product = getProduct(productId);

if (!order || !product) {
  document.querySelector('.js-order-tracking').innerHTML = `
    <p>Order not found. <a href="orders.html" class="link-primary">Back to orders</a></p>`;
} else {
  const orderProduct = order.products.find((p) => p.productId === productId);
  if (!orderProduct) {
    document.querySelector('.js-order-tracking').innerHTML = `
      <p>Product not found in this order. <a href="orders.html" class="link-primary">Back to orders</a></p>`;
  } else {
    // Calculate progress
    const today = dayjs();
    const orderDate = dayjs(order.placedAt);
    const deliveryDate = dayjs(orderProduct.estimatedDeliveryTime + ', ' + today.year());
    
    // Determine status
    let progressPercent = 50;
    let status = 'Shipped';
    const daysUntilDelivery = deliveryDate.diff(today, 'days');

    if (daysUntilDelivery > 2) {
      progressPercent = 20;
      status = 'Preparing';
    } else if (daysUntilDelivery <= 0) {
      progressPercent = 100;
      status = 'Delivered';
    } else {
      progressPercent = 50;
      status = 'Shipped';
    }

    document.querySelector('.js-order-tracking').innerHTML = `
      <a class="back-to-orders-link link-primary" href="orders.html">
        View all orders
      </a>

      <div class="delivery-date">
        Arriving on ${orderProduct.estimatedDeliveryTime}
      </div>

      <div class="product-info">${product.name}</div>
      <div class="product-info">Quantity: ${orderProduct.quantity}</div>

      <img class="product-image" src="${product.image}">

      <div class="progress-labels-container">
        <div class="progress-label ${status === 'Preparing' ? 'current-status' : ''}">Preparing</div>
        <div class="progress-label ${status === 'Shipped' ? 'current-status' : ''}">Shipped</div>
        <div class="progress-label ${status === 'Delivered' ? 'current-status' : ''}">Delivered</div>
      </div>

      <div class="progress-bar-container">
        <div class="progress-bar" style="width: ${progressPercent}%"></div>
      </div>`;
  }
}
