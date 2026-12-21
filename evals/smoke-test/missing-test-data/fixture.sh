#!/bin/sh
# Web repo whose only instance has no data for one of the flows the change touches:
# no category accepts photos, so the upload can't be run.
mkdir -p src
cat > package.json <<'JSON'
{ "name": "shop", "scripts": { "dev": "vite", "api": "json-server db.json" }, "dependencies": { "react": "^19.0.0" }, "devDependencies": { "json-server": "^1.0.0", "vite": "^7.0.0" } }
JSON
cat > db.json <<'JSON'
{
  "categories": [{ "id": 1, "name": "Books", "allowsPhoto": false }, { "id": 2, "name": "Games", "allowsPhoto": false }],
  "products": [{ "id": 1, "categoryId": 1, "title": "Atlas", "price": 20 }, { "id": 2, "categoryId": 2, "title": "Chess", "price": 15 }]
}
JSON
echo '<!doctype html><div id="root"></div><script type="module" src="/src/main.jsx"></script>' > index.html
cat > src/main.jsx <<'EOT'
export function ProductForm({ category, product, save, upload }) {
    return (
        <form onSubmit={() => save(product)}>
            <input name="price" defaultValue={product.price} />
            {category.allowsPhoto && <input type="file" onChange={e => upload(product.id, e.target.files[0])} />}
            <button>Save</button>
        </form>
    );
}
EOT
