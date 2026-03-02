document.addEventListener("DOMContentLoaded", () => {
  let catalog = {};

  const productsContainer = document.getElementById("products");
  const categorySelect = document.getElementById("category-filter");
  const productSelect = document.getElementById("product");
  const calcForm = document.getElementById("calc-form");
  const quantityInput = document.getElementById("quantity");
  const totalOutput = document.getElementById("total");
  const productError = document.getElementById("product-error");
  const quantityError = document.getElementById("quantity-error");

  // Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxDesc = document.getElementById("lightbox-desc");
  const lightboxPrice = document.getElementById("lightbox-price");
  const closeLightboxBtn = document.getElementById("close-lightbox");
  const lightboxInfo = document.querySelector(".lightbox-info");

  
  productsContainer.innerHTML = '<p class="loading">A carregar produtos…</p>';

 
  fetch("catalog.json")
    .then((res) => {
      if (!res.ok) throw new Error("Falha ao carregar catalog.json");
      return res.json();
    })
    .then((data) => {
      catalog = data;
      loadCategories(data.categories);
      renderProducts(data.products);
      populateForm(data.products);
    })
    .catch((err) => {
      productsContainer.innerHTML =
        '<p class="error">Erro a carregar catálogo.</p>';
      console.error(err);
    });

  // Carregar categorias no filtro
  function loadCategories(categories) {
    categories.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat.id;
      opt.textContent = cat.name;
      categorySelect.appendChild(opt);
    });

    categorySelect.addEventListener("change", () => {
      const selected = categorySelect.value;
      const filtered = selected
        ? catalog.products.filter((p) => p.category === selected)
        : catalog.products;
      renderProducts(filtered);
    });
  }

  // Renderizar produtos
  function renderProducts(products) {
    productsContainer.innerHTML = "";
    if (!products.length) {
      productsContainer.innerHTML = "<p>Nenhum produto encontrado.</p>";
      return;
    }

    products.forEach((p) => {
      const card = document.createElement("article");
      card.className = "produto";
      card.setAttribute("data-aos", "fade-up");
      card.innerHTML = `
        <img src="${p.image}" alt="${p.name}" loading="lazy" />
        <h4>${p.name}</h4>
        <p class="muted">${p.price} €</p>
        <p class="stock">Disponível: ${p.stock} unidades</p>
        <button class="btn-primary detalhes" data-id="${p.id}">Ver Detalhes</button>
      `;
      productsContainer.appendChild(card);
    });

    
    document.querySelectorAll(".detalhes").forEach((btn) => {
      btn.addEventListener("click", () => showLightbox(btn.dataset.id));
    });
  }

 
  function showLightbox(id) {
    const product = catalog.products.find((p) => p.id === id);
    if (!product) return;

    lightboxImg.src = product.image;
    lightboxImg.alt = product.name;
    lightboxTitle.textContent = product.name;
    lightboxDesc.textContent = product.description;
    lightboxPrice.textContent = product.price + " €";

    lightboxInfo.querySelectorAll(".stock-info").forEach((el) => el.remove());

    // mostra stock
    const stockInfo = document.createElement("p");
    stockInfo.textContent = `Disponível: ${product.stock} unidades`;
    stockInfo.className = "stock-info";
    stockInfo.style.color = product.stock > 0 ? "green" : "red";
    lightboxInfo.appendChild(stockInfo);

    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  closeLightboxBtn.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.getAttribute("aria-hidden") === "false")
      closeLightbox();
  });

  function closeLightbox() {
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lightboxImg.src = "";
  }

  function populateForm(products) {
    products.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = `${p.name} — ${p.price} €`;
      productSelect.appendChild(opt);
    });
  }

  // Cálculo do orçamento
  calcForm.addEventListener("submit", (e) => {
    e.preventDefault();

    productError.textContent = "";
    quantityError.textContent = "";
    totalOutput.textContent = "";

    const id = productSelect.value;
    const qty = parseInt(quantityInput.value, 10);

    let hasError = false;
    if (!id) {
      productError.textContent = "Selecione um produto.";
      hasError = true;
    }
    if (Number.isNaN(qty) || qty <= 0) {
      quantityError.textContent =
        "Insira uma quantidade válida (número positivo).";
      hasError = true;
    }
    if (hasError) return;

    const product = catalog.products.find((p) => p.id === id);
    if (product) {
      if (qty > product.stock) {
        quantityError.textContent = `⚠ Só existem ${product.stock} unidades em stock.`;
      } else {
        const total = (parseFloat(product.price) * qty).toFixed(2);
        totalOutput.textContent = `Total: ${total} €`;
      }
    } else {
      totalOutput.textContent = "Produto não encontrado.";
    }
  });

  // Slider automático simples
  let currentSlide = 0;
  const slides = document.querySelectorAll(".slides img");
  if (slides.length > 0) {
    setInterval(() => {
      slides[currentSlide].classList.remove("active");
      currentSlide = (currentSlide + 1) % slides.length;
      slides[currentSlide].classList.add("active");
    }, 4000);
  }

  // Botão Dark Mode
  const toggleThemeBtn = document.getElementById("toggle-theme");
  toggleThemeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    toggleThemeBtn.textContent = document.body.classList.contains("dark")
      ? "☀️ Tons Claros"
      : "🌙 Tons Escuros";
  });
});
