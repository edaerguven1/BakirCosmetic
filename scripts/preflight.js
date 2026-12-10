/* eslint-disable no-console */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const issues = [];
const htmlFiles = fs.readdirSync(root).filter((file) => file.endsWith('.html'));

function exactPath(relativePath) {
    let current = root;
    for (const segment of relativePath.split(/[\\/]+/).filter(Boolean)) {
        const names = fs.readdirSync(current);
        if (!names.includes(segment)) {
            const caseMatch = names.find((name) => name.toLowerCase() === segment.toLowerCase());
            return { ok: false, expected: caseMatch || null, received: segment };
        }
        current = path.join(current, segment);
    }
    return { ok: true };
}

function localReference(value) {
    const decoded = value.replace(/&amp;/g, '&');
    if (!decoded || /^(?:https?:|mailto:|tel:|data:|javascript:|#)/i.test(decoded)) return null;
    return decodeURIComponent(decoded.split('#')[0].split('?')[0]);
}

for (const file of htmlFiles) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    const ids = [...source.matchAll(/\bid=["']([^"']+)["']/gi)].map((match) => match[1]);
    for (const id of new Set(ids)) {
        if (ids.filter((candidate) => candidate === id).length > 1) issues.push(`${file}: duplicate id "${id}"`);
    }

    for (const match of source.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) {
        const reference = localReference(match[1]);
        if (!reference) continue;
        const relative = path.normalize(path.join(path.dirname(file), reference));
        const result = exactPath(relative);
        if (!result.ok) issues.push(`${file}: invalid path/casing "${reference}" (${JSON.stringify(result)})`);
    }

    for (const match of source.matchAll(/<img\b([^>]*)>/gi)) {
        if (!/\balt=["'][^"']*["']/i.test(match[1])) issues.push(`${file}: image missing alt text`);
    }

    for (const match of source.matchAll(/target=["']_blank["']([^>]*)>/gi)) {
        if (!/rel=["'][^"']*noopener/i.test(match[1])) issues.push(`${file}: target=_blank missing rel=noopener`);
    }
}

const cssFiles = [
    'style.css',
    'mobile.css',
    'product-showcase.css',
    ...fs.readdirSync(path.join(root, 'assets', 'css'))
        .filter((file) => file.endsWith('.css'))
        .map((file) => path.join('assets', 'css', file))
];

for (const file of cssFiles) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    for (const match of source.matchAll(/url\((['"]?)([^)'"?#]+)(?:[?#][^)'" ]*)?\1\)/gi)) {
        const reference = match[2].trim();
        if (!reference || /^(?:data:|https?:)/i.test(reference)) continue;
        const relative = path.normalize(path.join(path.dirname(file), decodeURIComponent(reference)));
        const result = exactPath(relative);
        if (!result.ok) issues.push(`${file}: invalid path/casing "${reference}" (${JSON.stringify(result)})`);
    }
}

const productContext = { window: {} };
vm.createContext(productContext);
vm.runInContext(fs.readFileSync(path.join(root, 'data', 'products_db.js'), 'utf8'), productContext);
const products = productContext.window.PRODUCT_DATA || [];
const productIds = products.map((product) => product.id);

if (new Set(productIds).size !== productIds.length) issues.push('Product data contains duplicate IDs');
for (const product of products) {
    if (!product.id || !product.name || !product.category || !product.image) {
        issues.push(`Product is missing a required field: ${product.id || product.name || 'unknown'}`);
        continue;
    }
    for (const image of [product.image, ...(product.gallery || [])].filter(Boolean)) {
        const result = exactPath(path.normalize(image));
        if (!result.ok) issues.push(`Product ${product.id}: invalid image path/casing "${image}"`);
    }
}

const catalogueSource = fs.readFileSync(path.join(root, 'assets', 'js', 'catalogs.js'), 'utf8');
if (!catalogueSource.includes('isEvalSupported: false')) issues.push('PDF.js must set isEvalSupported: false');
if (!catalogueSource.includes('enableScripting: false')) issues.push('PDF.js must set enableScripting: false');

if (issues.length) {
    console.error(`Preflight failed with ${issues.length} issue(s):`);
    issues.forEach((issue) => console.error(`- ${issue}`));
    process.exit(1);
}

console.log(`Preflight passed: ${htmlFiles.length} HTML pages and ${products.length} products checked.`);
