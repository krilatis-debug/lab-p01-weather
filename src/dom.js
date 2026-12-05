export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key in node) node[key] = value;
    else node.setAttribute(key, value);
  }
  node.append(...children);
  return node;
}

export function renderCity(city) {
  const place = [city.admin1, city.country].filter(Boolean).join(', ');
  return el(
    'li',
    { className: 'card', tabIndex: 0, dataset: { id: city.id } },
    el('h2', {}, city.name),
    el('p', {}, place || 'без уточнення'),
    el('p', { className: 'weather', hidden: true }),
  );
}