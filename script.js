const filterProduct = document.getElemenById('product-list');
const productList = document.QuerySelectorAll('product');

filterProduct.addEventListener('change', ()=>{
  const value = filterProduct.value;

  productList.forEach(element => {
    if (val === "", element.dataset.product === val) {
      element.classList.remove('hiddent')
    } else {
      element.classList.add('hidden')
    }
  });
})