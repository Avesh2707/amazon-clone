export let orders = JSON.parse(localStorage.getItem('orders')) || [];

function saveOrders() {
  localStorage.setItem('orders', JSON.stringify(orders));
}

export function addOrder(order) {
  orders = [order, ...orders];
  // Clear cart after placing order
  localStorage.removeItem('cart');
  saveOrders();
}

export function getOrder(orderId) {
  return orders.find((order) => order.id === orderId);
}
