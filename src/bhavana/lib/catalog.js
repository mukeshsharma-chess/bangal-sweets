import sweetMenu from '../data/sweet-categories.json';
import namkeenMenu from '../data/namkeen-categories.json';

const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function getCategoryProductSlug(category, item) {
  return `${category.slug}-${slugify(item)}`;
}

export function getNamkeenProductSlug(item) {
  return `namkeen-${slugify(item)}`;
}

export function getSweetCategory(slug) {
  return sweetMenu.categories.find((category) => category.slug === slug);
}

export function getNamkeenCategory(slug) {
  return namkeenMenu.categories.find((category) => category.slug === slug);
}
