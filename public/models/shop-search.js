const form = document.getElementById('shop-search');
const input = document.getElementById('shop-query');
const clear = document.getElementById('shop-clear');
const matches = document.getElementById('shop-matches');
const status = document.getElementById('shop-status');
const accessorySection = document.getElementById('shop-accessories');
const accessoryMatches = document.getElementById('shop-accessory-matches');
let catalog;

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function loadCatalog() {
  if (!catalog) {
    catalog = fetch('./shop-products.json', { cache: 'no-cache' })
      .then(response => {
        if (!response.ok) throw new Error('Search is unavailable');
        return response.json();
      })
      .then(rows => rows.map(row => ({
        ...row,
        searchText: normalize([row.title, row.details, row.keywords].join(' ')).replaceAll(' ', ''),
      })))
      .catch(error => {
        catalog = undefined;
        throw error;
      });
  }
  return catalog;
}

function resultCard(product) {
  const li = document.createElement('li');
  const link = document.createElement('a');
  link.href = product.href;
  if (product.image) {
    const photo = document.createElement('img');
    photo.src = new URL(product.image, new URL('../', location.href)).href;
    photo.alt = '';
    photo.loading = 'lazy';
    link.append(photo);
  }
  const copy = document.createElement('span');
  const title = document.createElement('strong');
  title.textContent = product.title;
  const details = document.createElement('small');
  details.textContent = product.details;
  const price = document.createElement('b');
  price.textContent = product.price;
  copy.append(title, details, price);
  link.append(copy);
  li.append(link);
  return li;
}

async function search() {
  const query = input.value.trim();
  const url = new URL(location.href);
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  if (url.href !== location.href) history.replaceState(null, '', url);
  clear.hidden = !input.value;
  matches.parentElement.hidden = !query;
  matches.replaceChildren();
  accessoryMatches.replaceChildren();
  accessorySection.hidden = true;
  status.textContent = '';
  if (!query) return;
  status.textContent = 'Searching…';
  try {
    const products = await loadCatalog();
    if (input.value.trim() !== query) return;
    const words = normalize(query).split(' ').filter(Boolean);
    const found = words.length ? products.filter(product => words.every(word => product.searchText.includes(word))) : [];
    const phoneModel = /^iphone\s*(\d+[a-z]?|xr|xs|x|se|air|duo)(?:\s*(pro max|pro|plus|mini|max))?$/i.exec(normalize(query));
    if (phoneModel) {
      const modelName = ['iPhone', phoneModel[1].toUpperCase(), phoneModel[2]?.replace(/\b\w/g, char => char.toUpperCase())].filter(Boolean).join(' ');
      const phones = found.filter(product => product.href.startsWith('../p/iphones/') && normalize(product.title).startsWith(normalize(modelName)));
      const accessories = found.filter(product => product.href.startsWith('../p/accessories/'));
      status.textContent = phones.length
        ? phones.length + (phones.length === 1 ? ' matching phone' : ' matching phones')
        : `No ${modelName} currently listed.`;
      matches.replaceChildren(...phones.map(resultCard));
      accessoryMatches.replaceChildren(...accessories.map(resultCard));
      accessorySection.hidden = !accessories.length;
      return;
    }
    status.textContent = found.length
      ? found.length + (found.length === 1 ? ' matching listing' : ' matching listings')
      : 'No available matches. Try another model or browse a category below.';
    matches.replaceChildren(...found.map(resultCard));
  } catch {
    if (input.value.trim() === query) status.textContent = 'Search could not load. Press Enter to retry or browse a category below.';
  }
}

form.hidden = false;
input.value = new URL(location.href).searchParams.get('q') || '';
input.addEventListener('input', search);
form.addEventListener('submit', event => {
  event.preventDefault();
  search();
});
clear.addEventListener('click', () => {
  input.value = '';
  search();
  input.focus();
});
search();
