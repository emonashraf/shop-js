const cardCount = document.getElementById('cardCount');
const container = document.getElementById('container');
const offcanvasCartContainer = document.getElementById('offcanvasCartContainer');

let offcanvasCartList =
  JSON.parse(localStorage.getItem('cart-list')) ?? [];


async function init() {
  const response = await fetch('./product.json');
  const products = await response.json();

  loadProducts(products);
  updateCart();
}

init();


function loadProducts(products) {
  let productWrap = '<div class="row gy-4">';

  products.forEach((product) => {
    productWrap += `
      <div class="col-6 col-lg-3">
        <div class="card h-100">
          <img src="${product.image}" class="card-img-top">
          <div class="card-body d-flex flex-column justify-content-between">
            
            <div class="mb-3">
              <h6 class="mb-0">${product.name}</h6>
              <small>${product.category}</small>
            </div>

            <p>Stock (${product.stock})</p>

            <div class="d-flex justify-content-between align-items-center">
              <span class="fw-bold fs-5">
                $${product.price}
                <del class="text-muted fs-6">$${product.previous_price}</del>
              </span>

              <button class="btn btn-primary addToCartBtn"
                      data-id="${product.id}">
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  productWrap += '</div>';
  container.innerHTML = productWrap;

  container.addEventListener('click', function (e) {
    if (!e.target.classList.contains('addToCartBtn')) return;

    const id = e.target.dataset.id;
    const product = products.find(p => p.id == id);
    const cartItem = offcanvasCartList.find(p => p.id == id);

    if (cartItem) {
      cartItem.qty += 1;
    } else {
      offcanvasCartList.push({ ...product, qty: 1 });
    }

    updateCart();
  });
}


function offcanvasCart() {

  if (offcanvasCartList.length === 0) {
    offcanvasCartContainer.innerHTML =
      "<p class='text-center'>Your cart is empty</p>";
    return;
  }

  let cartHTML = '';

  offcanvasCartList.forEach((product) => {

    cartHTML += `
      <div class="card mb-3">
        <div class="card-body">
          <button class="btn btn-sm btn-danger removeCartBtn mb-1" data-id="${product.id}">
            X
          </button>

          <div class="row align-items-center">
            <div class="col-3">
              <img src="${product.image}" class="img-fluid border"/>
            </div>
            <div class="col-9">
              <div class="d-flex justify-content-between">
                <div>
                  <h6 class="mb-0">${product.name}</h6>
                  <small>${product.category}</small>
                </div>
                <h5>$${product.price * product.qty}</h5>
              </div>

              <div class="mt-2">
                <button class="border px-2 decrease" data-id="${product.id}">-</button>
                <span class="border px-3">${product.qty}</span>
                <button class="border px-2 increase" data-id="${product.id}">+</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  offcanvasCartContainer.innerHTML = cartHTML;
}

offcanvasCartContainer.addEventListener('click', function (e) {

  const id = e.target.dataset.id;

  if (e.target.classList.contains('removeCartBtn')) {
    offcanvasCartList = offcanvasCartList.filter(p => p.id != id);
    updateCart();
  }

  if (e.target.classList.contains('increase')) {
    const item = offcanvasCartList.find(p => p.id == id);
    item.qty += 1;
    updateCart();
  }


  if (e.target.classList.contains('decrease')) {
    const item = offcanvasCartList.find(p => p.id == id);

    if (item.qty > 1) {
      item.qty -= 1;
    } else {
      offcanvasCartList = offcanvasCartList.filter(p => p.id != id);
    }

    updateCart();
  }

});


function updateCart() {

  const totalQuantity = offcanvasCartList.reduce((sum, item) => sum + item.qty, 0);

  cardCount.innerText = totalQuantity;

  localStorage.setItem('cart-list', JSON.stringify(offcanvasCartList));

  offcanvasCart();
}
