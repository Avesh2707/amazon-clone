import { orders } from '../data/orders.js';
import { getProduct } from '../data/products.js';
import { formatCurrancy } from './utils/money.js';
import { cart } from '../data/cart.js';
import { addToCart } from '../data/cart.js';

// Update cart quantity in header
function updateCartQuantity() {
  let total = 0;
  cart.forEach((item) => { total += item.quantity; });
  const el = document.querySelector('.js-cart-quantity');
  if (el) el.innerHTML = total;
}
updateCartQuantity();

// Render orders
let ordersHTML = '';

if (orders.length === 0) {
  ordersHTML = `
    <div class="empty-orders">
      <p>You haven't placed any orders yet.</p>
      <a href="index.html" class="button-primary" style="display:inline-block;padding:10px 20px;text-decoration:none;">Start Shopping</a>
    </div>`;
} else {
  orders.forEach((order) => {
    let productsHTML = '';

    order.products.forEach((orderProduct) => {
      const product = getProduct(orderProduct.productId);
      if (!product) return;

      productsHTML += `
        <div class="product-image-container">
          <img src="${product.image}">
        </div>
        <div class="product-details">
          <div class="product-name">${product.name}</div>
          <div class="product-delivery-date">
            Arriving on: ${orderProduct.estimatedDeliveryTime}
          </div>
          <div class="product-quantity">Quantity: ${orderProduct.quantity}</div>
          <button class="buy-again-button button-primary js-buy-again"
            data-product-id="${product.id}">
            <img class="buy-again-icon" src="images/icons/buy-again.png">
            <span class="buy-again-message">Buy it again</span>
          </button>
        </div>
        <div class="product-actions">
          <a href="tracking.html?orderId=${order.id}&productId=${product.id}">
            <button class="track-package-button button-secondary">
              Track package
            </button>
          </a>
        </div>`;
    });

    ordersHTML += `
      <div class="order-container">
        <div class="order-header">
          <div class="order-header-left-section">
            <div class="order-date">
              <div class="order-header-label">Order Placed:</div>
              <div>${order.placedAt}</div>
            </div>
            <div class="order-total">
              <div class="order-header-label">Total:</div>
              <div>$${formatCurrancy(order.totalCostCents)}</div>
            </div>
          </div>
          <div class="order-header-right-section">
            <div class="order-header-label">Order ID:</div>
            <div>${order.id}</div>
          </div>
        </div>
        <div class="order-details-grid">${productsHTML}</div>
      </div>`;
  });
}

document.querySelector('.js-orders-grid').innerHTML = ordersHTML;

// Buy again buttons
document.querySelectorAll('.js-buy-again').forEach((button) => {
  button.addEventListener('click', () => {
    const productId = button.dataset.productId;
    addToCart(productId, 1);
    button.innerHTML = `
      <img class="buy-again-icon" src="images/icons/checkmark.png">
      <span class="buy-again-message">Added!</span>`;
    setTimeout(() => {
      button.innerHTML = `
        <img class="buy-again-icon" src="images/icons/buy-again.png">
        <span class="buy-again-message">Buy it again</span>`;
    }, 2000);
    updateCartQuantity();
  });
});
