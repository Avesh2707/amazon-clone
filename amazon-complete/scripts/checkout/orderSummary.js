import { cart, removeFromcart, updateDeliveryOption, updateQuantity } from '../../data/cart.js';
import { products, getProduct } from '../../data/products.js';
import { formatCurrancy } from '../utils/money.js';
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';
import { deliveryOptions, getDeliveryOption } from '../../data/deliveryOptions.js';
import { renderPaymentSummary } from './paymentSummary.js';

export function renderOrderSummary() {
  // Update cart count in checkout header
  let cartQuantity = 0;
  cart.forEach((item) => { cartQuantity += item.quantity; });
  const headerLink = document.querySelector('.return-to-home-link');
  if (headerLink) {
    headerLink.innerHTML = `${cartQuantity} item${cartQuantity !== 1 ? 's' : ''}`;
  }

  let cartSummaryHTML = '';

  if (cart.length === 0) {
    cartSummaryHTML = `
      <div class="empty-cart">
        <p>Your cart is empty.</p>
        <a href="index.html" class="button-primary" style="display:inline-block;padding:10px 20px;text-decoration:none;">Continue Shopping</a>
      </div>`;
  }

  cart.forEach((cartItem) => {
    const productId = cartItem.productId;
    const matchingProduct = getProduct(productId);
    if (!matchingProduct) return;

    const deliveryOptionId = cartItem.deliveryOptionId;
    const deliveryOption = getDeliveryOption(deliveryOptionId);

    const today = dayjs();
    const deliveryDate = today.add(deliveryOption.deliveryDays, 'days');
    const dateString = deliveryDate.format('dddd, MMMM D');

    cartSummaryHTML += `
      <div class="cart-item-container js-cart-item-container-${matchingProduct.id}">
        <div class="delivery-date">
          Delivery date: ${dateString}
        </div>

        <div class="cart-item-details-grid">
          <img class="product-image" src="${matchingProduct.image}">

          <div class="cart-item-details">
            <div class="product-name">${matchingProduct.name}</div>
            <div class="product-price">$${formatCurrancy(matchingProduct.priceCents)}</div>
            <div class="product-quantity">
              <span>
                Quantity: <span class="quantity-label js-quantity-label-${matchingProduct.id}">${cartItem.quantity}</span>
              </span>
              <span class="update-quantity-link link-primary js-update-link"
                data-product-id="${matchingProduct.id}">
                Update
              </span>
              <input class="quantity-input js-quantity-input-${matchingProduct.id}"
                type="number" min="1" max="99"
                value="${cartItem.quantity}"
                style="display:none; width:50px; margin-left:8px;">
              <span class="save-quantity-link link-primary js-save-link"
                data-product-id="${matchingProduct.id}"
                style="display:none; margin-left:8px;">
                Save
              </span>
              <span class="delete-quantity-link link-primary js-delete-link"
                data-product-id="${matchingProduct.id}">
                Delete
              </span>
            </div>
          </div>

          <div class="delivery-options">
            <div class="delivery-options-title">Choose a delivery option:</div>
            ${deliveryOptionsHTML(matchingProduct, cartItem)}
          </div>
        </div>
      </div>`;
  });

  function deliveryOptionsHTML(matchingProduct, cartItem) {
    let html = '';
    deliveryOptions.forEach((deliveryOption) => {
      const today = dayjs();
      const deliveryDate = today.add(deliveryOption.deliveryDays, 'days');
      const dateString = deliveryDate.format('dddd, MMMM D');
      const priceString = deliveryOption.priceCents === 0
        ? 'FREE'
        : `$${formatCurrancy(deliveryOption.priceCents)} -`;
      const isChecked = deliveryOption.id === cartItem.deliveryOptionId;

      html += `
        <div class="delivery-option js-delivery-option"
          data-product-id="${matchingProduct.id}"
          data-delivery-option-id="${deliveryOption.id}">
          <input type="radio"
            ${isChecked ? 'checked' : ''}
            class="delivery-option-input"
            name="delivery-option-${matchingProduct.id}">
          <div>
            <div class="delivery-option-date">${dateString}</div>
            <div class="delivery-option-price">${priceString} - Shipping</div>
          </div>
        </div>`;
    });
    return html;
  }

  document.querySelector('.js-order-summary').innerHTML = cartSummaryHTML;

  // Delete listeners
  document.querySelectorAll('.js-delete-link').forEach((link) => {
    link.addEventListener('click', () => {
      const productId = link.dataset.productId;
      removeFromcart(productId);
      const container = document.querySelector(`.js-cart-item-container-${productId}`);
      container.remove();
      renderPaymentSummary();
      // Update header count
      let qty = 0;
      cart.forEach((i) => { qty += i.quantity; });
      const hl = document.querySelector('.return-to-home-link');
      if (hl) hl.innerHTML = `${qty} item${qty !== 1 ? 's' : ''}`;
    });
  });

  // Update quantity listeners
  document.querySelectorAll('.js-update-link').forEach((link) => {
    link.addEventListener('click', () => {
      const productId = link.dataset.productId;
      const container = document.querySelector(`.js-cart-item-container-${productId}`);
      container.classList.add('is-editing-quantity');
      const inputEl = document.querySelector(`.js-quantity-input-${productId}`);
      const saveLink = document.querySelector(`.js-save-link[data-product-id="${productId}"]`);
      link.style.display = 'none';
      inputEl.style.display = 'inline-block';
      saveLink.style.display = 'inline-block';
    });
  });

  document.querySelectorAll('.js-save-link').forEach((link) => {
    link.addEventListener('click', () => {
      const productId = link.dataset.productId;
      const inputEl = document.querySelector(`.js-quantity-input-${productId}`);
      const newQuantity = Number(inputEl.value);
      if (newQuantity <= 0 || newQuantity > 99 || isNaN(newQuantity)) {
        alert('Please enter a quantity between 1 and 99.');
        return;
      }
      updateQuantity(productId, newQuantity);
      const quantityLabel = document.querySelector(`.js-quantity-label-${productId}`);
      quantityLabel.innerHTML = newQuantity;
      link.style.display = 'none';
      inputEl.style.display = 'none';
      const updateLink = document.querySelector(`.js-update-link[data-product-id="${productId}"]`);
      updateLink.style.display = 'inline-block';
      renderPaymentSummary();
      // Update header count
      let qty = 0;
      cart.forEach((i) => { qty += i.quantity; });
      const hl = document.querySelector('.return-to-home-link');
      if (hl) hl.innerHTML = `${qty} item${qty !== 1 ? 's' : ''}`;
    });
  });

  // Delivery option listeners
  document.querySelectorAll('.js-delivery-option').forEach((element) => {
    element.addEventListener('click', () => {
      const { productId, deliveryOptionId } = element.dataset;
      updateDeliveryOption(productId, deliveryOptionId);
      renderOrderSummary();
      renderPaymentSummary();
    });
  });
}
