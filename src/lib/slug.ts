export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function ensureUniqueSlug(
  base: string,
  isAvailable: (slug: string) => Promise<boolean>
) {
  let slug = base;
  let counter = 2;

  while (!(await isAvailable(slug))) {
    slug = `${base}-${counter}`;
    counter += 1;
  }

  return slug;
}
