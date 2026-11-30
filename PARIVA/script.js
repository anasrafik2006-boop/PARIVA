
'use strict';




// Extension des fichiers de chaque dossier 
const IMAGE_EXTENSIONS = {
  products: 'jpg',
  categories: 'png',
  icons: 'png',
  banners: 'jpg'
};

// Les trois avantages affichés sous les promotions
const PERKS = [
  { file: 'livraison', title: 'Livraison partout au Maroc', subtitle: 'Rapide et sécurisée' },
  { file: 'paiement', title: 'Paiement à la livraison', subtitle: '(simulation de démonstration)' },
  { file: 'quality', title: 'Service client', subtitle: 'À votre écoute' }
];

// Construit une balise <img> avec une image de remplacement
// utilisée si le fichier n'existe pas
function buildImageTag(src, alt, fallback) {
  return `<img src="${src}" alt="${alt}" data-fb="${fallback}" loading="lazy">`;
}

// Quand une image ne charge pas, on la remplace par son image de secours
document.addEventListener('error', event => {
  const image = event.target;
  if (image.tagName !== 'IMG' || !image.dataset.fb) return;

  const fallback = image.dataset.fb;
  delete image.dataset.fb; // évite toute boucle

  if (fallback.startsWith('data:')) {
    image.src = fallback;
  } else {
    const placeholder = document.createElement('span');
    placeholder.textContent = fallback;
    image.replaceWith(placeholder);
  }
}, true);


/* ==========================================================
   1. DONNÉES (catalogue de démonstration)
   ========================================================== */

const CATEGORIES = [
  { id: 'visage', label: 'Soins du visage', color: '#8fc3a3', shape: 'tube' },
  { id: 'corps', label: 'Soins du corps', color: '#e8c36a', shape: 'pump' },
  { id: 'cheveux', label: 'Soins des cheveux', color: '#2f8f5b', shape: 'bottle' },
  { id: 'bebe', label: 'Bébé et maman', color: '#f0a7b5', shape: 'bottle' }
];

// Chaque ligne :
// [nom, catégorie, prix, ancien prix (0 = pas de promo), note, avis, ventes, description]
const RAW_PRODUCTS = [
  ['Crème nettoyante douce', 'visage', 89, 0, 4.5, 112, 340, 'Nettoie en douceur sans dessécher. Convient aux peaux sensibles, sans parfum.'],
  ['Gel purifiant peaux mixtes', 'visage', 119, 149, 4.3, 87, 280, 'Gel purifiant qui régule le sébum et affine le grain de peau.'],
  ['Lait corporel nourrissant', 'corps', 99, 0, 4.4, 156, 410, 'Lait corporel à l\'huile d\'amande douce, hydratation longue durée.'],
  ['Huile sèche corps & cheveux', 'corps', 179, 0, 4.8, 203, 520, 'Huile légère non grasse qui nourrit et apporte de l\'éclat.'],
  ['Shampooing anti-pelliculaire', 'cheveux', 149, 0, 4.6, 89, 460, 'Traite efficacement les pellicules et apaise le cuir chevelu.'],
  ['Masque réparateur cheveux', 'cheveux', 129, 169, 4.2, 64, 190, 'Masque intense pour cheveux secs et abîmés, effet soyeux.'],
  ['Crème hydratante 24h', 'visage', 199, 249, 4.7, 124, 610, 'Hydratation intense à l\'acide hyaluronique pendant 24 heures.'],
  ['Brume hydratante visage', 'visage', 79, 0, 4.1, 58, 150, 'Brume rafraîchissante à l\'eau thermale, à vaporiser à tout moment.'],
  ['Sérum vitamine C éclat', 'visage', 229, 289, 4.6, 98, 380, 'Sérum antioxydant qui illumine le teint et atténue les taches.'],
  ['Sérum acide hyaluronique', 'visage', 189, 0, 4.5, 77, 300, 'Repulpe la peau et lisse les ridules de déshydratation.'],
  ['Crème solaire SPF 50+', 'corps', 139, 0, 4.7, 211, 700, 'Haute protection UVA/UVB, texture fluide non collante.'],
  ['Stick solaire SPF 50', 'visage', 99, 129, 4.2, 45, 170, 'Stick pratique pour zones sensibles : nez, lèvres, oreilles.'],
  ['Gel douche surgras', 'corps', 59, 0, 4.0, 73, 330, 'Gel douche doux qui respecte l\'équilibre naturel de la peau.'],
  ['Savon intime apaisant', 'corps', 69, 0, 4.4, 61, 210, 'Formule apaisante au pH adapté, usage quotidien.'],
  ['Lait de toilette bébé', 'bebe', 85, 0, 4.8, 134, 440, 'Nettoie et protège la peau délicate des bébés, sans rinçage.'],
  ['Crème anti-vergetures maman', 'bebe', 159, 199, 4.3, 52, 160, 'Prévient l\'apparition des vergetures pendant la grossesse.'],
  ['Shampooing doux bébé', 'bebe', 119, 0, 4.5, 142, 480, 'Shampooing sans larmes, très doux pour le cuir chevelu des bébés.'],
  ['Sérum fortifiant cheveux', 'cheveux', 169, 209, 4.4, 91, 250, 'Sérum qui renforce la fibre capillaire et stimule la pousse.']
];

/*Transforme chaque ligne en objet produit lisible*/
const PRODUCTS = RAW_PRODUCTS
  .map((row, index) => ({
    id: index + 1,
    name: row[0],
    cat: row[1],
    price: row[2],
    old: row[3],
    rating: row[4],
    reviews: row[5],
    sales: row[6],
    desc: row[7]
  }))
  .map(product => ({
    ...product,
    img: `assets/products/${product.id}.${IMAGE_EXTENSIONS.products}`,
    fb: makeProductImage(product)
  }));


/*2. UTILITAIRES*/


const selectOne = (selector, parent = document) => parent.querySelector(selector);
const selectAll = (selector, parent = document) => [...parent.querySelectorAll(selector)];

function findCategory(id) {
  return CATEGORIES.find(category => category.id === id);
}

const formatMoney = amount => amount.toLocaleString('fr-FR') + ' MAD';

const discountPercent = product => Math.round((1 - product.price / product.old) * 100);

const starsText = rating => '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));

// Génère une image SVG (data URI) cohérente avec la catégorie du produit
function makeProductImage(product) {
  const category = findCategory(product.cat);
  const color = category.color;

  const shapes = {
    tube: `<path d="M70 40h60l-8 150a10 10 0 0 1-10 10H88a10 10 0 0 1-10-10z" fill="#fff" stroke="${color}" stroke-width="3"/><rect x="66" y="26" width="68" height="20" rx="6" fill="${color}"/><rect x="82" y="100" width="36" height="40" rx="6" fill="${color}" opacity=".35"/>`,
    pump: `<rect x="60" y="80" width="80" height="120" rx="18" fill="#fff" stroke="${color}" stroke-width="3"/><rect x="92" y="40" width="16" height="42" fill="${color}"/><rect x="78" y="30" width="46" height="12" rx="6" fill="${color}"/><rect x="74" y="118" width="52" height="40" rx="6" fill="${color}" opacity=".35"/>`,
    bottle: `<rect x="62" y="56" width="76" height="144" rx="16" fill="#fff" stroke="${color}" stroke-width="3"/><rect x="80" y="28" width="40" height="32" rx="6" fill="${color}"/><rect x="74" y="110" width="52" height="50" rx="6" fill="${color}" opacity=".4"/>`,
    jar: `<rect x="48" y="100" width="104" height="80" rx="16" fill="#fff" stroke="${color}" stroke-width="3"/><rect x="44" y="80" width="112" height="28" rx="8" fill="${color}"/><rect x="66" y="128" width="68" height="26" rx="6" fill="${color}" opacity=".35"/>`,
    dropper: `<rect x="70" y="90" width="60" height="110" rx="14" fill="${color}" opacity=".85"/><rect x="82" y="68" width="36" height="26" rx="4" fill="#333"/><path d="M90 68V34a10 10 0 0 1 20 0v34z" fill="#555"/><rect x="80" y="132" width="40" height="34" rx="4" fill="#fff" opacity=".8"/>`,
    box: `<rect x="52" y="60" width="96" height="140" rx="10" fill="#fff" stroke="${color}" stroke-width="3"/><rect x="52" y="60" width="96" height="36" rx="10" fill="${color}"/><circle cx="100" cy="146" r="22" fill="${color}" opacity=".4"/>`
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230"><ellipse cx="100" cy="212" rx="60" ry="8" fill="#000" opacity=".08"/>${shapes[category.shape]}</svg>`;

  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}


//3. ÉTAT (panier sauvegardé dans localStorage)
  

const CART_STORAGE_KEY = 'pariva_cart';

// Le panier : { idProduit: quantité }
let cart = {};
try {
  cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || {};
} catch {
  cart = {};
}

// Nettoie les produits inconnus
Object.keys(cart).forEach(id => {
  if (!PRODUCTS.some(product => product.id == id)) delete cart[id];
});

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    /* stockage indisponible */
  }
}

// Liste des lignes du panier : [{ product, quantity }, ...]
function getCartLines() {
  return Object.entries(cart).map(([id, quantity]) => ({
    product: PRODUCTS.find(item => item.id == id),
    quantity
  }));
}

function getCartCount() {
  return Object.values(cart).reduce((total, quantity) => total + quantity, 0);
}

function getCartTotal() {
  return getCartLines().reduce((sum, line) => sum + line.product.price * line.quantity, 0);
}

function addToCart(id, amount = 1) {
  cart[id] = (cart[id] || 0) + amount;
  saveCart();
  renderCart();
}

function setQuantity(id, quantity) {
  if (quantity <= 0) delete cart[id];
  else cart[id] = quantity;
  saveCart();
  renderCart();
}


/* ------ 4. AFFICHAGE DES PRODUITS----------*/

function buildProductCard(product) {
  const price = product.old
    ? `<s>${formatMoney(product.old)}</s>${formatMoney(product.price)}<i>-${discountPercent(product)}%</i>`
    : formatMoney(product.price);

  return `<article class="card" data-view="${product.id}" tabindex="0">
    ${product.old ? '<span class="promo">' + t('promo') + '</span>' : ''}
    ${buildImageTag(product.img, pname(product), product.fb)}
    <div class="stars">${starsText(product.rating)} <small>${product.rating} (${product.reviews})</small></div>
    <h3>${pname(product)}</h3><span class="cat-l">${cname(findCategory(product.cat))}</span>
    <div class="price">${price}</div>
    <div class="card-actions"><button class="add" data-add="${product.id}" aria-label="${t('addCart')}">+</button><button class="fav${favs.has(product.id) ? ' on' : ''}" data-fav="${product.id}" aria-label="${t('fav')}">${favs.has(product.id) ? '♥' : '♡'}</button></div></article>`;
}

function renderProducts(container, products) {
  container.innerHTML = products.map(buildProductCard).join('');
  selectAll('.card', container).forEach(observeReveal);
}

function renderHome() {

  // Catégories
  //  le comportement d'origine est conservé tel quel)
  
  selectOne('#cats').innerHTML = CATEGORIES.map(category => `<button class="cat" data-cat="${category.id}">${buildImageTag(`assets/categories/${category.id}.${IMAGE_EXTENSIONS.categories}`, '', category.icon)}<small>${cname(category)}</small></button>`).join('');

  // Avantages

  selectOne('#perks').innerHTML = PERKS.map((perk, i) => `<div>${buildImageTag(`assets/icons/${perk.file}.${IMAGE_EXTENSIONS.icons}`, '', perk.emoji)}<b>${t('perkT')[i]}</b><small>${t('perkS')[i]}</small></div>`).join('');

  // Bannière : utilise assets/banners/hero si elle existe
  const heroImage = new Image();
  heroImage.onload = () => Object.assign(selectOne('#heroImg').style, {
    backgroundImage: `url(${heroImage.src})`,
    backgroundSize: 'cover',
    borderRadius: '18px'
  });
  heroImage.src = `assets/banners/hero.${IMAGE_EXTENSIONS.banners}`;

  // Produits populaires (les 4 plus vendus) et produits en promotion
  const bestSellers = [...PRODUCTS].sort((a, b) => b.sales - a.sales).slice(0, 4);
  renderProducts(selectOne('#popular'), bestSellers);
  renderProducts(selectOne('#promos'), PRODUCTS.filter(product => product.old));

  // Liste déroulante des catégories de la boutique
  selectOne('#filterCategory').innerHTML = '<option value="">' + t('allCat') + '</option>'
    + CATEGORIES.map(category => `<option value="${category.id}">${cname(category)}</option>`).join('');
}


//5. RECHERCHE, FILTRES ET TRI (combinables)


const SORT_FUNCTIONS = {
  asc: (a, b) => a.price - b.price,
  desc: (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
  pop: (a, b) => b.sales - a.sales
};

function renderShop() {
  const searchText = selectOne('#filterName').value.trim().toLowerCase();
  const category = selectOne('#filterCategory').value;
  const minPrice = parseFloat(selectOne('#filterMinPrice').value);
  const maxPrice = parseFloat(selectOne('#filterMaxPrice').value);
  const sortMode = selectOne('#filterSort').value;

  const products = PRODUCTS.filter(product =>
    (!searchText || (product.name + ' ' + pname(product)).toLowerCase().includes(searchText)) &&
    (!category || product.cat === category) &&
    (isNaN(minPrice) || product.price >= minPrice) &&
    (isNaN(maxPrice) || product.price <= maxPrice)
  );

  if (SORT_FUNCTIONS[sortMode]) products.sort(SORT_FUNCTIONS[sortMode]);

  renderProducts(selectOne('#shop'), products);
  selectOne('#empty').hidden = products.length > 0;

  selectOne('#count').textContent = products.length + ' ' + t(products.length > 1 ? 'countN' : 'count1');
}

// Va à la boutique (avec une catégorie présélectionnée si elle est donnée)
function goToShop(category) {
  if (category !== undefined) selectOne('#filterCategory').value = category;
  renderShop();
  selectOne('#boutique').scrollIntoView();
}


//6. APERÇU RAPIDE D'UN PRODUIT (quick view, sans rechargement)


function openQuickView(id) {
  const product = PRODUCTS.find(item => item.id == id);
  const box = selectOne('#quick');
  let quantity = 1;

  const price = product.old
    ? `<s>${formatMoney(product.old)}</s> ${formatMoney(product.price)} <i>-${discountPercent(product)}%</i>`
    : formatMoney(product.price);

  box.innerHTML = `<button class="icon-btn x" data-qclose aria-label="Fermer">✕</button>
    ${buildImageTag(product.img, pname(product), product.fb)}
    <div><h3>${pname(product)}</h3><span class="tag">${cname(findCategory(product.cat))}</span>
    <p class="stars" style="margin-top:8px">${starsText(product.rating)} <small>${product.rating} (${product.reviews} ${t('reviews')})</small></p>
    <p class="big">${price}</p><p>${pdesc(product)}</p>
    <div class="qrow"><div class="qty"><button data-q="-1" aria-label="Moins">−</button><span id="quickQty">1</span><button data-q="1" aria-label="Plus">+</button></div>
    <button class="btn" id="quickAddBtn">🛒 ${t('addCart')}</button></div></div>`;

  box.hidden = false;

  box.onclick = event => {
    const data = event.target.dataset;

    // Boutons « − » et « + » de la quantité
    if (data.q) {
      quantity = Math.max(1, quantity + +data.q);
      selectOne('#quickQty').textContent = quantity;
    }
    // Bouton « Ajouter au panier »
    if (event.target.id === 'quickAddBtn') {
      addToCart(product.id, quantity);
      closeQuickView();
      openDrawer('cart');
    }
    // Bouton de fermeture « ✕ »
    if ('qclose' in data) closeQuickView();
  };

  box.querySelector('.x').focus();
}

function closeQuickView() {
  selectOne('#quick').hidden = true;
}


//7. PANIER


function renderCart() {
  const count = getCartCount();

  selectOne('#cartCount').textContent = count;
  selectOne('#cartTitleCount').textContent = count;

  // Lignes du panier (ou message « panier vide »)
  selectOne('#cartItems').innerHTML = count
    ? getCartLines().map(({ product, quantity }) => `<div class="item">${buildImageTag(product.img, '', product.fb)}
    <div><h4>${pname(product)}</h4><small>${t('unit')} ${formatMoney(product.price)}</small>
    <div class="qty"><button data-dec="${product.id}" aria-label="Diminuer">−</button><span>${quantity}</span><button data-inc="${product.id}" aria-label="Augmenter">+</button></div></div>
    <div><button class="del" data-del="${product.id}" aria-label="Supprimer">🗑️</button><b>${formatMoney(product.price * quantity)}</b></div></div>`).join('')
    : '<p class="empty-cart">' + t('cartEmpty') + '</p>';

  selectOne('#cartTotal').textContent = formatMoney(getCartTotal());
  updateShip();

  // Les boutons « Commander » et « Vider » sont désactivés si le panier est vide
  selectOne('#toCheckout').disabled = selectOne('#clearCart').disabled = !count;

  // Récapitulatif affiché dans le formulaire de commande
  selectOne('#recap').innerHTML = getCartLines().map(({ product, quantity }) => `<p><span>${quantity} × ${pname(product)}</span><span>${formatMoney(product.price * quantity)}</span></p>`).join('')
    + `<p><b>${t('total')}</b><b>${formatMoney(getCartTotal())}</b></p>`;
}

/* Panneaux latéraux : panier puis commande (cachés au départ) */
function openDrawer(id) {
  ['cart', 'checkout', 'favs'].forEach(drawerId => {
    const drawer = selectOne('#' + drawerId);
    drawer.classList.toggle('open', drawerId === id);
    drawer.setAttribute('aria-hidden', drawerId !== id);
  });
  selectOne('#overlay').hidden = false;
}

function closeDrawers() {
  selectAll('.drawer').forEach(drawer => {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  });
  selectOne('#overlay').hidden = true;
}

// Remet le formulaire de commande à son état de départ
function resetCheckout() {
  selectOne('#orderForm').hidden = false;
  selectOne('#orderDone').hidden = true;
  selectOne('#orderErr').textContent = '';
  selectOne('#stepInfo').classList.add('on');
  selectOne('#stepConfirmation').classList.remove('on');
}


//8. FORMULAIRES (simulation, aucune donnée enregistrée)


// Numéro marocain : +212 ou 0, puis 5, 6 ou 7, puis 8 chiffres
const isValidPhone = text => /^(?:\+212|0)[5-7]\d{8}$/.test(text.replace(/[\s.-]/g, ''));

// --- Formulaire de commande ---
selectOne('#orderForm').addEventListener('submit', event => {
  event.preventDefault();

  const form = event.target;
  const errorBox = selectOne('#orderErr');
  const value = fieldName => form.elements[fieldName].value.trim();

  if (!getCartCount()) {
    errorBox.textContent = t('e1');
    return;
  }
  if (!value('name') || !value('tel') || !value('addr') || !value('city')) {
    errorBox.textContent = t('e2');
    return;
  }
  if (!isValidPhone(value('tel'))) {
    errorBox.textContent = t('e3');
    return;
  }

  // Simulation : rien n'est envoyé ni stocké. On vide le panier puis on confirme.
  cart = {};
  saveCart();
  renderCart();
  form.reset();

  form.hidden = true;
  selectOne('#orderDone').hidden = false;
  selectOne('#stepInfo').classList.remove('on');
  selectOne('#stepConfirmation').classList.add('on');
});

// --- Formulaire de contact ---
// Champs : n = nom, e = e-mail, m = message
selectOne('#contactForm').addEventListener('submit', event => {
  event.preventDefault();

  const form = event.target;
  const errorBox = selectOne('#contactErr');
  const successBox = selectOne('#contactOk');

  successBox.hidden = true;
  errorBox.textContent = '';

  if (!form.n.value.trim() || !form.m.value.trim()) {
    errorBox.textContent = t('e4');
    return;
  }
  if (!/^\S+@\S+\.\S+$/.test(form.e.value.trim())) {
    errorBox.textContent = t('e5');
    return;
  }

  form.reset();
  successBox.hidden = false;
});


//9. ÉVÉNEMENTS


// Clics : ajout au panier, quantités, catégories, aperçu rapide, fermeture
document.addEventListener('click', event => {
  const target = event.target;
  const getAttributeOf = name => target.closest(`[${name}]`)?.getAttribute(name);

  if (getAttributeOf('data-fav')) {
    event.stopPropagation();
    toggleFav(+getAttributeOf('data-fav'));
    return;
  }
  if (getAttributeOf('data-routine')) {
    getAttributeOf('data-routine').split(',').forEach(id => addToCart(+id));
    openDrawer('cart');
    return;
  }
  if (getAttributeOf('data-add')) {
    event.stopPropagation();
    addToCart(+getAttributeOf('data-add'));
    return;
  }
  if (getAttributeOf('data-inc')) return setQuantity(+getAttributeOf('data-inc'), cart[getAttributeOf('data-inc')] + 1);
  if (getAttributeOf('data-dec')) return setQuantity(+getAttributeOf('data-dec'), cart[getAttributeOf('data-dec')] - 1);
  if (getAttributeOf('data-del')) return setQuantity(+getAttributeOf('data-del'), 0);
  if (getAttributeOf('data-cat')) return goToShop(getAttributeOf('data-cat'));
  if (getAttributeOf('data-view') && !target.closest('#quick')) return openQuickView(getAttributeOf('data-view'));
  if (target.closest('[data-close]') || target.id === 'overlay') return closeDrawers();
});

// Clavier : Échap ferme tout, Entrée ouvre l'aperçu d'une carte produit
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeQuickView();
    closeDrawers();
  }
  if (event.key === 'Enter' && event.target.matches('.card')) {
    openQuickView(event.target.dataset.view);
  }
});

// Panier et commande
selectOne('#cartBtn').onclick = () => openDrawer('cart');

selectOne('#toCheckout').onclick = () => {
  resetCheckout();
  openDrawer('checkout');
};

selectOne('#clearCart').onclick = () => {
  cart = {};
  saveCart();
  renderCart();
};

// Menu mobile
selectOne('#burger').onclick = () => selectOne('#nav').classList.toggle('open');

selectOne('#nav').onclick = event => {
  if (event.target.tagName === 'A') selectOne('#nav').classList.remove('open');
};

// Recherche dans l'en-tête : recopie le texte dans la boutique
selectOne('#headerSearch').addEventListener('submit', event => {
  event.preventDefault();
  selectOne('#filterName').value = selectOne('#headerSearchInput').value;
  goToShop();
});

// Filtres de la boutique
['#filterName', '#filterCategory', '#filterMinPrice', '#filterMaxPrice', '#filterSort'].forEach(selector => {
  selectOne(selector).addEventListener('input', renderShop);
});

selectOne('#filterReset').onclick = () => {
  selectAll('.filters input,.filters select').forEach(field => field.value = '');
  renderShop();
};

// Lien actif dans la navigation selon la section visible
const navLinks = selectAll('.nav a');

const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id));
  }
}), { rootMargin: '-40% 0px -55% 0px' });

['accueil', 'promotions', 'boutique', 'contact'].forEach(id => sectionObserver.observe(selectOne('#' + id)));


/* ==========================================================
   AJOUTS : langues, favoris, livraison gratuite, conseil (chat),
   apparition progressive, bouton retour en haut, WhatsApp, gouttes
   ========================================================== */

const FREE_SHIPPING = 300; // seuil de livraison gratuite (MAD)
const WHATSAPP_NUMBER = '212717856538';

const L = {
  fr: {
    welcome: 'Bienvenue chez PARIVA', tag: 'Parapharmacie en ligne', search: 'Rechercher un produit...', nav: ['Accueil', 'Boutique', 'Promotions', 'Contact'],
    h1: 'Prenez soin de vous <em>naturellement</em>', heroP: 'Une parapharmacie en ligne pour votre beauté, votre santé et votre bien-être.', heroBtn: 'Découvrir notre boutique', upto: "Jusqu'à<br><b>-40%</b>",
    titles: ['🌿 Nos produits populaires', '🏷️ Produits en promotion', '🛍️ Boutique', '✉️ Contact'],
    fName: 'Nom du produit...', fMin: 'Prix min (MAD)', fMax: 'Prix max (MAD)', sort: ['Trier par...', 'Prix croissant', 'Prix décroissant', 'Meilleures notes', 'Popularité'], reset: 'Réinitialiser',
    empty: 'Aucun produit ne correspond à votre recherche. Modifiez vos critères ou réinitialisez les filtres.',
    infos: ['📍 Beni Mellal centre ville ', '📞 07 17 85 65 38', '📧 priva.pharm@contact.com', '🕘 Lun–Sam : 9h00 – 20h00 · Dim : fermé'],
    cLabels: ['Nom complet *', 'E-mail *', 'Message *'], send: 'Envoyer le message', cOk: "Message simulé avec succès. Aucun envoi réel n'a été effectué.",
    copy: '© 2026 PARIVA — Votre bien-être, notre priorite.',
    cartH: 'Mon panier (<span id="cartTitleCount">0</span>)', total: 'Total', order: 'Commander', clear: 'Vider le panier',
    chkH: '🛒 Finaliser ma commande', steps: ['Informations', 'Confirmation'],
    oLabels: ['Nom complet *', 'Téléphone *', 'Adresse *', 'Ville *', 'Informations complémentaires (facultatif)'],
    ph: ['Votre nom et prénom', '06 12 34 56 78', 'Votre adresse...', 'Votre ville'], confirm: '✓ Confirmer la commande',
    doneH: 'Commande simulée avec succès', doneP: "Merci ! Il s'agit d'une démonstration : aucune commande réelle n'a été envoyée et aucune donnée personnelle n'a été enregistrée. Votre panier a été vidé.", back2: 'Retour à la boutique',
    promo: 'Promotion', addCart: 'Ajouter au panier', fav: 'Ajouter aux favoris', reviews: 'avis · données fictives', unit: 'Prix unitaire :', cartEmpty: 'Votre panier est vide.',
    allCat: 'Toutes les catégories', count1: 'produit affiché', countN: 'produits affichés',
    e1: 'Votre panier est vide.', e2: 'Veuillez remplir tous les champs obligatoires (*).', e3: 'Numéro invalide. Exemple : 06 12 34 56 78.', e4: 'Veuillez renseigner votre nom et votre message.', e5: 'Adresse e-mail invalide.',
    cats: ['Soins du visage', 'Soins du corps', 'Soins des cheveux', 'Bébé et maman'],
    perkT: ['Livraison partout au Maroc', 'Paiement à la livraison', 'Service client'], perkS: ['Rapide et sécurisée', '(simulation de démonstration)', 'À votre écoute'],
    shipLeft: 'Plus que {n} pour la livraison gratuite', shipOk: '🎉 Livraison gratuite débloquée !', shipEmpty: 'Livraison gratuite dès {n}',
    favsH: '♥ Mes favoris', favEmpty: 'Aucun favori pour le moment.', favs: 'Favoris', top: 'Retour en haut', wa: 'Écrire sur WhatsApp', waMsg: "Bonjour PARIVA, j'ai une question…",
    chatSub: 'Conseils beauté & soins', chat: 'Conseil PARIVA', close: 'Fermer', restartL: 'Recommencer',
    hello: 'Bonjour 🌿 Je suis PARIVA Conseil. Sur quoi puis-je vous conseiller ?', optSkin: '🧴 Conseil peau', optHair: '💇‍♀️ Conseil cheveux',
    skinQ: 'Quel est votre type de peau ?', hairQ: 'Quel est votre besoin pour les cheveux ?',
    skinTypes: ['Grasse', 'Sèche', 'Mixte', 'Sensible'], hairTypes: ['Secs et abîmés', 'Gras', 'Chute', 'Pellicules'],
    skinT: ['Votre routine pour peau grasse', 'Votre routine pour peau sèche', 'Votre routine pour peau mixte', 'Votre routine pour peau sensible'],
    hairT: ['Votre routine cheveux secs et abîmés', 'Votre routine cheveux gras', 'Votre routine anti-chute', 'Votre routine anti-pellicules'],
    st: { cleanse: 'Nettoyer', treat: 'Traiter', hydrate: 'Hydrater', protect: 'Protéger', soothe: 'Apaiser', repair: 'Réparer', nourish: 'Nourrir', strengthen: 'Fortifier', scalp: 'Cuir chevelu' },
    here: 'Voici la routine idéale avec les produits de notre boutique :', addAll: 'Ajouter la routine au panier', back: '← Retour', restart: '↻ Recommencer', again: 'D’accord, que souhaitez-vous ?',
    limited: 'Notre catalogue de démonstration ne contient pas encore plus de produits pour ce besoin.'
  },
  en: {
    welcome: 'Welcome to PARIVA', tag: 'Online parapharmacy', search: 'Search for a product...', nav: ['Home', 'Shop', 'Deals', 'Contact'],
    h1: 'Take care of yourself <em>naturally</em>', heroP: 'An online parapharmacy for your beauty, health and well-being.', heroBtn: 'Discover our shop', upto: 'Up to<br><b>-40%</b>',
    titles: ['🌿 Our popular products', '🏷️ Products on sale', '🛍️ Shop', '✉️ Contact'],
    fName: 'Product name...', fMin: 'Min price (MAD)', fMax: 'Max price (MAD)', sort: ['Sort by...', 'Price: low to high', 'Price: high to low', 'Best rated', 'Popularity'], reset: 'Reset',
    empty: 'No product matches your search. Change your criteria or reset the filters.',
    infos: ['📍 Beni Mellal city centre ', '📞 07 17 85 65 38', '📧 priva.pharm@contact.com', '🕘 Mon–Sat: 9:00 am – 8:00 pm · Sun: closed'],
    cLabels: ['Full name *', 'E-mail *', 'Message *'], send: 'Send message', cOk: 'Message simulated successfully. Nothing was actually sent.',
    copy: '© 2026 PARIVA — Your well-being, our priority.',
    cartH: 'My cart (<span id="cartTitleCount">0</span>)', total: 'Total', order: 'Checkout', clear: 'Empty cart',
    chkH: '🛒 Complete my order', steps: ['Details', 'Confirmation'],
    oLabels: ['Full name *', 'Phone *', 'Address *', 'City *', 'Additional information (optional)'],
    ph: ['Your full name', '06 12 34 56 78', 'Your address...', 'Your city'], confirm: '✓ Confirm order',
    doneH: 'Order simulated successfully', doneP: 'Thank you! This is a demo: no real order was sent and no personal data was saved. Your cart has been emptied.', back2: 'Back to the shop',
    promo: 'Sale', addCart: 'Add to cart', fav: 'Add to favourites', reviews: 'reviews · sample data', unit: 'Unit price:', cartEmpty: 'Your cart is empty.',
    allCat: 'All categories', count1: 'product shown', countN: 'products shown',
    e1: 'Your cart is empty.', e2: 'Please fill in all required fields (*).', e3: 'Invalid number. Example: 06 12 34 56 78.', e4: 'Please enter your name and message.', e5: 'Invalid e-mail address.',
    cats: ['Face care', 'Body care', 'Hair care', 'Baby & mum'],
    perkT: ['Delivery across Morocco', 'Cash on delivery', 'Customer service'], perkS: ['Fast and secure', '(demo simulation)', 'Here to help'],
    shipLeft: 'Only {n} left for free delivery', shipOk: '🎉 Free delivery unlocked!', shipEmpty: 'Free delivery from {n}',
    favsH: '♥ My favourites', favEmpty: 'No favourites yet.', favs: 'Favourites', top: 'Back to top', wa: 'Chat on WhatsApp', waMsg: 'Hello PARIVA, I have a question…',
    chatSub: 'Beauty & care advice', chat: 'PARIVA advice', close: 'Close', restartL: 'Restart',
    hello: 'Hello 🌿 I’m PARIVA Conseil. What would you like advice on?', optSkin: '🧴 Skin advice', optHair: '💇‍♀️ Hair advice',
    skinQ: 'What is your skin type?', hairQ: 'What does your hair need?',
    skinTypes: ['Oily', 'Dry', 'Combination', 'Sensitive'], hairTypes: ['Dry & damaged', 'Oily', 'Hair loss', 'Dandruff'],
    skinT: ['Your routine for oily skin', 'Your routine for dry skin', 'Your routine for combination skin', 'Your routine for sensitive skin'],
    hairT: ['Your routine for dry & damaged hair', 'Your routine for oily hair', 'Your anti-hair-loss routine', 'Your anti-dandruff routine'],
    st: { cleanse: 'Cleanse', treat: 'Treat', hydrate: 'Moisturize', protect: 'Protect', soothe: 'Soothe', repair: 'Repair', nourish: 'Nourish', strengthen: 'Strengthen', scalp: 'Scalp' },
    here: 'Here is the ideal routine with products from our shop:', addAll: 'Add routine to cart', back: '← Back', restart: '↻ Restart', again: 'Sure, what would you like?',
    limited: 'Our demo catalogue does not yet include more products for this need.'
  },
  ar: {
    welcome: 'مرحباً بكم في PARIVA', tag: 'صيدلية شبه طبية أونلاين', search: 'ابحثوا عن منتج...', nav: ['الرئيسية', 'المتجر', 'العروض', 'اتصل بنا'],
    h1: 'اعتنوا بأنفسكم <em>بشكل طبيعي</em>', heroP: 'صيدلية شبه طبية أونلاين لجمالكم وصحتكم وراحتكم.', heroBtn: 'اكتشفوا متجرنا', upto: 'حتى<br><b>-40%</b>',
    titles: ['🌿 منتجاتنا الأكثر طلباً', '🏷️ منتجات في العرض', '🛍️ المتجر', '✉️ اتصل بنا'],
    fName: 'اسم المنتج...', fMin: 'أدنى سعر (درهم)', fMax: 'أقصى سعر (درهم)', sort: ['ترتيب حسب...', 'السعر تصاعدياً', 'السعر تنازلياً', 'الأعلى تقييماً', 'الأكثر طلباً'], reset: 'إعادة الضبط',
    empty: 'لا يوجد منتج يطابق بحثكم. غيّروا المعايير أو أعيدوا ضبط التصفية.',
    infos: ['📍 وسط مدينة بني ملال ', '📞 07 17 85 65 38', '📧 priva.pharm@contact.com', '🕘 الاثنين–السبت: 9:00 – 20:00 · الأحد: مغلق'],
    cLabels: ['الاسم الكامل *', 'البريد الإلكتروني *', 'الرسالة *'], send: 'إرسال الرسالة', cOk: 'تمت محاكاة إرسال الرسالة بنجاح. لم يتم إرسال أي شيء فعلياً.',
    copy: '© 2026 PARIVA — راحتكم أولويتنا.',
    cartH: 'سلتي (<span id="cartTitleCount">0</span>)', total: 'المجموع', order: 'اطلبوا الآن', clear: 'إفراغ السلة',
    chkH: '🛒 إتمام الطلب', steps: ['المعلومات', 'التأكيد'],
    oLabels: ['الاسم الكامل *', 'الهاتف *', 'العنوان *', 'المدينة *', 'معلومات إضافية (اختياري)'],
    ph: ['اسمكم الكامل', '06 12 34 56 78', 'عنوانكم...', 'مدينتكم'], confirm: '✓ تأكيد الطلب',
    doneH: 'تمت محاكاة الطلب بنجاح', doneP: 'شكراً! هذا عرض تجريبي: لم يتم إرسال أي طلب حقيقي ولم تُحفظ أي بيانات شخصية. تم إفراغ سلتكم.', back2: 'العودة إلى المتجر',
    promo: 'عرض', addCart: 'أضف إلى السلة', fav: 'أضف إلى المفضلة', reviews: 'تقييم · بيانات تجريبية', unit: 'سعر الوحدة:', cartEmpty: 'سلتكم فارغة.',
    allCat: 'كل الفئات', count1: 'منتج معروض', countN: 'منتجات معروضة',
    e1: 'سلتكم فارغة.', e2: 'المرجو ملء جميع الحقول الإجبارية (*).', e3: 'رقم غير صالح. مثال: 06 12 34 56 78.', e4: 'المرجو إدخال الاسم والرسالة.', e5: 'عنوان البريد الإلكتروني غير صالح.',
    cats: ['العناية بالوجه', 'العناية بالجسم', 'العناية بالشعر', 'الأم والطفل'],
    perkT: ['توصيل إلى جميع أنحاء المغرب', 'الدفع عند الاستلام', 'خدمة العملاء'], perkS: ['سريع وآمن', '(محاكاة تجريبية)', 'في خدمتكم'],
    shipLeft: 'بقي {n} للحصول على التوصيل المجاني', shipOk: '🎉 تم الحصول على التوصيل المجاني!', shipEmpty: 'توصيل مجاني ابتداءً من {n}',
    favsH: '♥ مفضلتي', favEmpty: 'لا توجد منتجات مفضلة حالياً.', favs: 'المفضلة', top: 'العودة إلى الأعلى', wa: 'تواصلوا عبر واتساب', waMsg: 'مرحباً PARIVA، لدي سؤال…',
    chatSub: 'نصائح للجمال والعناية', chat: 'استشارة PARIVA', close: 'إغلاق', restartL: 'بداية جديدة',
    hello: 'مرحباً 🌿 أنا PARIVA Conseil. في ماذا تحتاجون استشارة؟', optSkin: '🧴 استشارة للبشرة', optHair: '💇‍♀️ استشارة للشعر',
    skinQ: 'ما هو نوع بشرتكم؟', hairQ: 'ما حاجة شعركم؟',
    skinTypes: ['دهنية', 'جافة', 'مختلطة', 'حساسة'], hairTypes: ['جاف وتالف', 'دهني', 'تساقط', 'قشرة'],
    skinT: ['روتينكم للبشرة الدهنية', 'روتينكم للبشرة الجافة', 'روتينكم للبشرة المختلطة', 'روتينكم للبشرة الحساسة'],
    hairT: ['روتينكم للشعر الجاف والتالف', 'روتينكم للشعر الدهني', 'روتينكم ضد تساقط الشعر', 'روتينكم ضد القشرة'],
    st: { cleanse: 'التنظيف', treat: 'العلاج', hydrate: 'الترطيب', protect: 'الحماية', soothe: 'التهدئة', repair: 'الإصلاح', nourish: 'التغذية', strengthen: 'التقوية', scalp: 'فروة الرأس' },
    here: 'إليكم الروتين المناسب من منتجات متجرنا:', addAll: 'أضيفوا الروتين إلى السلة', back: '← رجوع', restart: '↻ بداية جديدة', again: 'حسناً، ماذا تريدون؟',
    limited: 'كتالوجنا التجريبي لا يضم حالياً منتجات أكثر لهذه الحاجة.'
  }
};

// Noms et descriptions des produits (le français reste dans RAW_PRODUCTS)
const PT = {
  en: [
    ['Gentle cleansing cream', 'Cleanses gently without drying. Suitable for sensitive skin, fragrance-free.'],
    ['Purifying gel (combination skin)', 'Purifying gel that regulates sebum and refines skin texture.'],
    ['Nourishing body lotion', 'Body lotion with sweet almond oil, long-lasting hydration.'],
    ['Dry oil for body & hair', 'Lightweight non-greasy oil that nourishes and adds glow.'],
    ['Anti-dandruff shampoo', 'Effectively treats dandruff and soothes the scalp.'],
    ['Repairing hair mask', 'Intense mask for dry, damaged hair, silky finish.'],
    ['24h moisturizing cream', 'Intense hydration with hyaluronic acid for 24 hours.'],
    ['Hydrating face mist', 'Refreshing thermal water mist, spray any time.'],
    ['Vitamin C radiance serum', 'Antioxidant serum that brightens the complexion and fades spots.'],
    ['Hyaluronic acid serum', 'Plumps the skin and smooths dehydration lines.'],
    ['SPF 50+ sunscreen', 'High UVA/UVB protection, light non-sticky texture.'],
    ['SPF 50 sun stick', 'Handy stick for sensitive areas: nose, lips, ears.'],
    ['Extra-mild shower gel', 'Gentle shower gel that respects the skin’s natural balance.'],
    ['Soothing intimate wash', 'Soothing formula with a suitable pH, for daily use.'],
    ['Baby cleansing milk', 'Cleanses and protects delicate baby skin, no rinse.'],
    ['Mum stretch-mark cream', 'Helps prevent stretch marks during pregnancy.'],
    ['Gentle baby shampoo', 'Tear-free shampoo, very gentle on baby’s scalp.'],
    ['Hair strengthening serum', 'Serum that strengthens the hair fibre and stimulates growth.']
  ],
  ar: [
    ['كريم تنظيف لطيف', 'ينظف بلطف دون تجفيف. مناسب للبشرة الحساسة وخالٍ من العطر.'],
    ['جل منقٍّ للبشرة المختلطة', 'جل منقٍّ ينظم الدهون ويصفّي ملمس البشرة.'],
    ['لوشن الجسم المغذي', 'لوشن للجسم بزيت اللوز الحلو يرطب لفترة طويلة.'],
    ['زيت جاف للجسم والشعر', 'زيت خفيف غير دهني يغذي ويمنح إشراقة.'],
    ['شامبو مضاد للقشرة', 'يعالج القشرة بفعالية ويهدئ فروة الرأس.'],
    ['ماسك إصلاح الشعر', 'ماسك مكثف للشعر الجاف والتالف بنعومة حريرية.'],
    ['كريم ترطيب 24 ساعة', 'ترطيب مكثف بحمض الهيالورونيك لمدة 24 ساعة.'],
    ['رذاذ ترطيب للوجه', 'رذاذ منعش بالماء الحراري، يُستعمل في أي وقت.'],
    ['سيروم فيتامين C للإشراقة', 'سيروم مضاد للأكسدة يفتح البشرة ويخفف البقع.'],
    ['سيروم حمض الهيالورونيك', 'يمنح البشرة امتلاءً ويخفف خطوط الجفاف.'],
    ['كريم واقٍ من الشمس SPF 50+', 'حماية عالية من الأشعة UVA/UVB بقوام خفيف غير لزج.'],
    ['ستيك واقٍ من الشمس SPF 50', 'ستيك عملي للمناطق الحساسة: الأنف والشفاه والأذنين.'],
    ['جل استحمام لطيف', 'جل استحمام يحترم التوازن الطبيعي للبشرة.'],
    ['صابون حميمي مهدئ', 'تركيبة مهدئة بدرجة حموضة مناسبة للاستعمال اليومي.'],
    ['حليب تنظيف للرضع', 'ينظف بشرة الرضع الرقيقة ويحميها دون شطف.'],
    ['كريم الأم ضد علامات التمدد', 'يساعد على الوقاية من علامات التمدد أثناء الحمل.'],
    ['شامبو لطيف للرضع', 'شامبو بدون دموع، لطيف جداً على فروة رأس الرضع.'],
    ['سيروم مقوٍّ للشعر', 'سيروم يقوي ألياف الشعر ويحفز نموه.']
  ]
};

let currentLang = 'fr';
try { currentLang = localStorage.getItem('pariva_lang') || 'fr'; } catch { /* ignore */ }
if (!L[currentLang]) currentLang = 'fr';

const t = key => L[currentLang][key] ?? L.fr[key];
const pname = p => currentLang === 'fr' ? p.name : PT[currentLang][p.id - 1][0];
const pdesc = p => currentLang === 'fr' ? p.desc : PT[currentLang][p.id - 1][1];
const cname = c => t('cats')[CATEGORIES.indexOf(c)];

// Applique les textes fixes du HTML dans la langue choisie
function applyStatic() {
  const rows = [
    ['.brand small', 'tag'], ['.welcome', 'welcome'], ['#headerSearchInput', 'search', 'p'], ['.nav a', 'nav'], ['.hero h1', 'h1', 'h'], ['.hero p', 'heroP'],
    ['.hero .btn', 'heroBtn'], ['.hero-badge', 'upto', 'h'], ['.title', 'titles'], ['#filterName', 'fName', 'p'],
    ['#filterMinPrice', 'fMin', 'p'], ['#filterMaxPrice', 'fMax', 'p'], ['#filterSort option', 'sort'], ['#filterReset', 'reset'],
    ['#empty', 'empty'], ['.infos li', 'infos'], ['#contactForm label', 'cLabels', 'l'], ['#contactForm button', 'send'],
    ['#contactOk', 'cOk'], ['.footer > p', 'copy'], ['#cart > header h3', 'cartH', 'h'], ['#cart .sum span', 'total'],
    ['#toCheckout', 'order'], ['#clearCart', 'clear'], ['#checkout > header h3', 'chkH'], ['.steps li', 'steps'],
    ['#orderForm label', 'oLabels', 'l'], ['#orderForm input', 'ph', 'p'], ['#orderForm button[type=submit]', 'confirm'],
    ['#orderDone h3', 'doneH'], ['#orderDone p', 'doneP'], ['#orderDone .btn', 'back2'], ['#favs > header h3', 'favsH'],
    ['#chatSub', 'chatSub'], ['#chatFab', 'chat', 'a'], ['#chatClose', 'close', 'a'], ['#chatRestart', 'restartL', 'a'],
    ['#toTop', 'top', 'a'], ['#wa', 'wa', 'a'], ['#favBtn', 'favs', 'a']
  ];
  rows.forEach(([selector, key, mode = 't']) => {
    const value = t(key);
    selectAll(selector).forEach((element, index) => {
      const text = Array.isArray(value) ? value[index] : value;
      if (text === undefined) return;
      if (mode === 'h') element.innerHTML = text;
      else if (mode === 'p') element.placeholder = text;
      else if (mode === 'a') element.setAttribute('aria-label', text);
      else if (mode === 'l') element.childNodes[0].nodeValue = text;
      else element.textContent = text;
    });
  });
  selectOne('#wa').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t('waMsg'))}`;
  selectOne('#chatPanel').setAttribute('aria-label', 'PARIVA Conseil');
}

function setLang(lang) {
  currentLang = lang;
  try { localStorage.setItem('pariva_lang', lang); } catch { /* ignore */ }
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  selectAll('#lang button').forEach(button => button.classList.toggle('on', button.dataset.lang === lang));

  const selectedCategory = selectOne('#filterCategory').value;
  applyStatic();
  renderHome();
  selectOne('#filterCategory').value = selectedCategory;
  renderShop();
  renderCart();
  renderFavs();
  if (chatStarted) chatStart();
}

/* ---------- Favoris ---------- */
const FAV_STORAGE_KEY = 'pariva_favs';
let favs = new Set();
try {
  favs = new Set((JSON.parse(localStorage.getItem(FAV_STORAGE_KEY)) || []).filter(id => PRODUCTS.some(p => p.id === id)));
} catch { favs = new Set(); }

function toggleFav(id) {
  if (favs.has(id)) favs.delete(id); else favs.add(id);
  try { localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify([...favs])); } catch { /* ignore */ }
  selectAll(`.card [data-fav="${id}"]`).forEach(button => {
    button.classList.toggle('on', favs.has(id));
    button.textContent = favs.has(id) ? '♥' : '♡';
  });
  renderFavs();
}

function renderFavs() {
  selectOne('#favCount').textContent = favs.size;
  selectOne('#favItems').innerHTML = favs.size
    ? [...favs].map(id => PRODUCTS.find(p => p.id === id)).map(product => `<div class="item">${buildImageTag(product.img, '', product.fb)}
      <div><h4>${pname(product)}</h4><small>${formatMoney(product.price)}</small></div>
      <div><button class="del" data-fav="${product.id}" aria-label="${t('fav')}">🗑️</button><button class="add" data-add="${product.id}" aria-label="${t('addCart')}">+</button></div></div>`).join('')
    : `<p class="empty-cart">${t('favEmpty')}</p>`;
}

/* ---------- Barre de livraison gratuite ---------- */
function updateShip() {
  const total = getCartTotal();
  const left = FREE_SHIPPING - total;
  selectOne('#shipTxt').textContent = !total
    ? t('shipEmpty').replace('{n}', formatMoney(FREE_SHIPPING))
    : left > 0 ? t('shipLeft').replace('{n}', formatMoney(left)) : t('shipOk');
  selectOne('#shipFill').style.width = Math.min(100, total / FREE_SHIPPING * 100) + '%';
}

/* ---------- Apparition progressive ---------- */
const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) {
    entry.target.classList.add('in');
    revealObserver.unobserve(entry.target);
  }
}), { threshold: 0.08 });

function observeReveal(element) {
  element.classList.add('rv');
  revealObserver.observe(element);
}

/* ---------- Conseil PARIVA (chat) ---------- */
// [étape, id produit] — ids = ordre de RAW_PRODUCTS
const ROUTINES = {
  skin: [
    [['cleanse', 2], ['treat', 10], ['hydrate', 7], ['protect', 11]],
    [['cleanse', 1], ['treat', 10], ['hydrate', 7], ['protect', 11]],
    [['cleanse', 2], ['treat', 9], ['hydrate', 7], ['protect', 11]],
    [['cleanse', 1], ['soothe', 8], ['hydrate', 7], ['protect', 12]]
  ],
  hair: [
    [['repair', 6], ['nourish', 4], ['strengthen', 18]],
    [['scalp', 5]],
    [['strengthen', 18], ['repair', 6]],
    [['scalp', 5], ['strengthen', 18]]
  ]
};

let chatStack = [];
let chatStarted = false;
const chatBox = () => selectOne('#chatMsgs');
const scrollChat = () => { chatBox().scrollTop = chatBox().scrollHeight; };

function chatMsg(html, who) {
  const bubble = document.createElement('div');
  bubble.className = 'msg ' + who;
  bubble.innerHTML = html;
  chatBox().appendChild(bubble);
  scrollChat();
  return bubble;
}

function botSay(html, done) {
  selectOne('#chatOpts').innerHTML = '';
  const bubble = chatMsg('<span class="dots"><i></i><i></i><i></i></span>', 'bot');
  setTimeout(() => {
    bubble.innerHTML = html;
    scrollChat();
    if (done) done();
  }, 600);
}

function setOpts(list) {
  const box = selectOne('#chatOpts');
  box.innerHTML = '';
  list.forEach(([label, action, css]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    if (css) button.className = css;
    button.onclick = action;
    box.appendChild(button);
  });
  scrollChat();
}

function chatStart() {
  chatBox().innerHTML = '';
  botSay(t('hello'), rootOpts);
}

function rootOpts() {
  chatStack = ['root'];
  setOpts([[t('optSkin'), () => chooseTopic('skin')], [t('optHair'), () => chooseTopic('hair')]]);
}

function chooseTopic(topic) {
  chatMsg(t(topic === 'skin' ? 'optSkin' : 'optHair'), 'me');
  askTopic(topic);
}

function askTopic(topic) {
  chatStack = ['root', topic];
  botSay(t(topic + 'Q'), () => setOpts(
    t(topic + 'Types').map((label, index) => [label, () => chooseType(topic, index)])
      .concat([[t('back'), chatBack, 'ghost']])
  ));
}

function chooseType(topic, index) {
  chatMsg(t(topic + 'Types')[index], 'me');
  chatStack = ['root', topic, index];
  botSay(routineCard(topic, index), () => setOpts([[t('back'), chatBack, 'ghost'], [t('restart'), chatStart, 'ghost']]));
}

function chatBack() {
  if (chatStack.length === 3) askTopic(chatStack[1]);
  else botSay(t('again'), rootOpts);
}

function routineCard(topic, index) {
  const steps = ROUTINES[topic][index].map(([step, id]) => ({ step, product: PRODUCTS.find(p => p.id === id) }));
  const total = steps.reduce((sum, item) => sum + item.product.price, 0);
  const ids = steps.map(item => item.product.id).join(',');
  const rows = steps.map(({ step, product }, number) => `<li><span class="n">${number + 1}</span>
    <div class="rp" data-view="${product.id}" tabindex="0">${buildImageTag(product.img, '', product.fb)}
    <div><small>${t('st')[step]}</small><b>${pname(product)}</b><span>${formatMoney(product.price)}</span></div></div>
    <button class="add" data-add="${product.id}" aria-label="${t('addCart')}">+</button></li>`).join('');
  const note = topic === 'hair' && index === 1 ? `<p class="note">${t('limited')}</p>` : '';

  return `${t('here')}<div class="rcard"><h4>${t(topic + 'T')[index]}</h4><ol>${rows}</ol>${note}
    <button class="btn full" data-routine="${ids}">${t('addAll')} · ${formatMoney(total)}</button></div>`;
}

selectOne('#chatFab').onclick = () => {
  const panel = selectOne('#chatPanel');
  panel.hidden = !panel.hidden;
  selectOne('#chatFab').setAttribute('aria-expanded', !panel.hidden);
  selectOne('#chatFab').classList.remove('ping');
  if (!panel.hidden && !chatStarted) {
    chatStarted = true;
    chatStart();
  }
};
selectOne('#chatClose').onclick = () => { selectOne('#chatPanel').hidden = true; selectOne('#chatFab').setAttribute('aria-expanded', 'false'); };
selectOne('#chatRestart').onclick = () => chatStart();

/* ---------- Bouton retour en haut, langues, favoris ---------- */
selectOne('#toTop').onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
window.addEventListener('scroll', () => selectOne('#toTop').classList.toggle('show', window.scrollY > 300), { passive: true });
selectOne('#lang').onclick = event => { if (event.target.dataset.lang) setLang(event.target.dataset.lang); };
selectOne('#favBtn').onclick = () => openDrawer('favs');

/* ---------- Fond : gouttes ---------- */
(function makeDrops() {
  const layer = selectOne('#bg');
  const amount = window.innerWidth < 600 ? 9 : 18;
  for (let i = 0; i < amount; i++) {
    const size = 14 + Math.random() * 46;
    const drop = document.createElement('i');
    drop.className = 'drop';
    drop.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 96}%;animation-duration:${18 + Math.random() * 22}s;animation-delay:-${Math.random() * 40}s`;
    layer.appendChild(drop);
  }
})();

// Apparition progressive des blocs fixes
selectAll('.hero, section.wrap').forEach(observeReveal);


//10. INITIALISATION


setLang(currentLang);
