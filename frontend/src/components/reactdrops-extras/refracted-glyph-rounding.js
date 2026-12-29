/*!
ReactDrops Component License 1.0

Copyright (c) 2026 ReactDrops

1. Scope and definitions

This license applies to ReactDrops software and associated documentation that
expressly carry this license or are distributed under a LICENSE file containing
it (the "Software"). "Licensor" means the copyright holder granting rights in
the Software, and only to the extent that holder has authority to grant them.
"You" means the individual or entity exercising these rights.

An "End Product" is a website, application, service, or other finished project
whose primary purpose is something other than providing reusable components,
source code, templates, or development assets to others.

2. Permitted uses

Subject to this license, Licensor grants You a worldwide, non-exclusive,
royalty-free license to use, copy, modify, and incorporate the Software into
unlimited personal, internal, and commercial End Products. You may charge for
End Products, subscriptions, development services, and work for clients.

You may distribute the Software as an integrated part of an End Product,
including in browser-delivered JavaScript. You may provide End Product source
code to a client, and share the Software with employees and contractors who
need it to develop or maintain End Products. Those recipients may use the
Software for those purposes subject to this license. This permission does not
authorize them to redistribute the Software as a reusable development asset.

3. Restricted redistribution

Unless You obtain separate written permission from Licensor, You may not sell,
sublicense, publish, share, or otherwise redistribute the Software, or a
substantial portion of it, whether unchanged or modified:

(a) as a standalone component, component library, UI kit, source-code bundle,
    registry, or other collection of reusable development assets;
(b) as part of a theme, template, starter project, or similar product offered
    to multiple recipients for reuse in their own projects; or
(c) through a builder or generation service that offers the Software as
    reusable blocks or source-code exports for others' projects.

These restrictions apply to paid and free redistribution. Renaming, restyling,
repackaging, translating, or modifying the Software does not remove them.
Building separate finished websites or applications for multiple clients is
permitted; offering a reusable template or kit containing the Software is not.

Public source-code hosting by Licensor is not permission to republish the
Software under another license. This license does not override any separate
rights granted directly by Licensor or applicable code-hosting terms.

4. Notices and ownership

Retain this license and applicable copyright and third-party notices in source
copies of the Software and permitted source distributions. No visible credit
or ReactDrops logo is required in an End Product's user interface.

Licensor retains ownership of its Software. You retain rights in Your own
contributions, subject to the license for any incorporated Software. No rights
to trademarks, trade names, or logos are granted by this license.

5. Third-party materials and separate grants

Dependencies, fonts, images, videos, and other third-party materials remain
subject to their respective licenses. Separately identified third-party code
is licensed under its stated terms, and these restrictions do not limit rights
granted by its copyright holders. Retain all required third-party notices.
Demo media are not licensed by this document; obtain Your own permission or
replace them with media You are entitled to use.

This license does not revoke rights granted under other valid licenses. It does
not assert ownership of third-party work or grant rights Licensor lacks.

6. Termination

The permissions granted here continue unless terminated for a material breach.
If You fail to cure a material breach within 30 days after receiving written
notice from Licensor, Your permissions terminate. On termination, cease uses
and distributions requiring this license. Rights under independently granted
licenses and rights that applicable law does not allow to be restricted remain
unaffected. Sections 3 through 7 survive termination.

7. Disclaimer

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT. TO THE MAXIMUM EXTENT
PERMITTED BY APPLICABLE LAW, LICENSOR AND CONTRIBUTORS SHALL NOT BE LIABLE FOR
ANY CLAIM, DAMAGES, OR OTHER LIABILITY, WHETHER IN CONTRACT, TORT, OR OTHERWISE,
ARISING FROM, OUT OF, OR IN CONNECTION WITH THE SOFTWARE OR ITS USE.

This license does not limit rights or exceptions that applicable law makes
non-waivable. No other permissions are granted by implication.
*/
function solidRuns(pixels, width, y) {
    const runs = [];
    let inside = false;
    let alpha = y * width * 4 + 3;
    for (let x = 0; x < width; x++, alpha += 4) {
        const solid = pixels[alpha] >= 128;
        if (solid === inside)
            continue;
        runs.push(x);
        inside = solid;
    }
    if (inside)
        runs.push(width);
    return runs;
}
function invertRuns(runs, { left, right }) {
    const inverse = [left, ...runs, right];
    if (inverse[1] === left)
        inverse.splice(0, 2);
    if (inverse[inverse.length - 2] === right)
        inverse.length -= 2;
    return inverse;
}
// Join the runs that begin and end at these per-column changes, and clear them.
function mergeRuns(changes, { left, right }) {
    const runs = [];
    let open = 0;
    for (let x = left; x <= right; x++) {
        const change = changes[x];
        if (change === 0)
            continue;
        changes[x] = 0;
        if (open === 0)
            runs.push(x);
        open += change;
        if (open === 0)
            runs.push(x);
    }
    return runs;
}
// Cover every pixel within an exact brush radius of these runs. Following the
// outline avoids measuring distances across the whole glyph for each step.
function growRuns(rows, radius, brush) {
    const { scaleX, scaleY, left, right } = brush;
    const threshold = radius * radius;
    const widest = Math.floor(radius / Math.sqrt(scaleX)) + 1;
    const reach = [];
    for (let dy = 0; scaleY * dy ** 2 <= threshold; dy++) {
        let dx = widest;
        while (scaleX * dx ** 2 + scaleY * dy ** 2 > threshold)
            dx--;
        reach.push(dx);
    }
    const changes = new Int32Array(right + 1);
    const grown = [];
    for (let y = 0; y < rows.length; y++) {
        const last = Math.min(rows.length - 1, y + reach.length - 1);
        for (let row = Math.max(0, y - reach.length + 1); row <= last; row++) {
            const runs = rows[row];
            const dx = reach[Math.abs(row - y)];
            for (let i = 0; i < runs.length; i += 2) {
                changes[Math.max(left, runs[i] - dx)]++;
                changes[Math.min(right, runs[i + 1] + dx)]--;
            }
        }
        grown.push(mergeRuns(changes, brush));
    }
    return grown;
}
/** Exact distance to the nearest run, in brush radii, up to `reach` rows away. */
function distanceToRuns(rows, x, y, reach, brush) {
    let nearest = Infinity;
    const last = Math.min(rows.length - 1, y + reach);
    for (let row = Math.max(0, y - reach); row <= last; row++) {
        const runs = rows[row];
        const offset = brush.scaleY * (row - y) ** 2;
        for (let i = 0; i < runs.length; i += 2) {
            const gap = Math.max(0, runs[i] - x, x - runs[i + 1] + 1);
            nearest = Math.min(nearest, brush.scaleX * gap ** 2 + offset);
        }
    }
    return Math.sqrt(nearest);
}
// Round the glyph silhouette before generating its refraction and light masks.
// An elliptical brush follows the font's own scale, including flattened text.
export function roundGlyphCorners(pixels, width, height, radiusX, radiusY) {
    if (!Number.isFinite(radiusX) || !Number.isFinite(radiusY) || Math.min(radiusX, radiusY) <= 0.5)
        return;
    const original = [];
    let originalArea = 0;
    let left = width;
    let right = 0;
    let top = height;
    let bottom = 0;
    for (let y = 0; y < height; y++) {
        const runs = solidRuns(pixels, width, y);
        original.push(runs);
        if (!runs.length)
            continue;
        for (let i = 0; i < runs.length; i += 2)
            originalArea += runs[i + 1] - runs[i];
        left = Math.min(left, runs[0]);
        right = Math.max(right, runs[runs.length - 1]);
        top = Math.min(top, y);
        bottom = y + 1;
    }
    if (!originalArea)
        return;
    // Keep small punctuation and narrow stems from disappearing at high values.
    const limit = Math.min(1, (right - left) / (radiusX * 4), (bottom - top) / (radiusY * 4));
    radiusX *= limit;
    radiusY *= limit;
    left = Math.max(0, left - Math.ceil(radiusX) - 2);
    right = Math.min(width, right + Math.ceil(radiusX) + 2);
    top = Math.max(0, top - Math.ceil(radiusY) - 2);
    bottom = Math.min(height, bottom + Math.ceil(radiusY) + 2);
    const brush = {
        scaleX: 1 / (radiusX * radiusX),
        scaleY: 1 / (radiusY * radiusY),
        left,
        right,
    };
    // A smaller inward radius keeps letter apertures open. Opening rounds the
    // outer corners without adding a stroke or moving the straight edges.
    const closed = growRuns(original.slice(top, bottom), 0.35, brush);
    const outside = growRuns(closed.map((runs) => invertRuns(runs, brush)), 0.35, brush);
    const ink = growRuns(outside, 1, brush).map((runs) => invertRuns(runs, brush));
    // Coverage only varies along the antialiased rim. It is saturated on both
    // sides, so just the rim needs its real distance to the remaining ink.
    const antialiasScale = Math.min(radiusX, radiusY);
    const coverageAt = (distance) => Math.round(Math.max(0, Math.min(1, 0.5 + (1 - distance) * antialiasScale)) * 255);
    const rim = 0.5 / antialiasScale;
    const solid = growRuns(ink, Math.max(0, 1 - rim), brush);
    const touched = growRuns(ink, 1 + rim, brush);
    const solidCoverage = coverageAt(0);
    const reach = Math.ceil((1 + rim) * radiusY);
    const cropWidth = right - left;
    const coverage = new Uint8Array(cropWidth * ink.length);
    let roundedArea = 0;
    for (let y = 0; y < ink.length; y++) {
        const row = y * cropWidth - left;
        const covered = touched[y];
        let next = 0;
        for (let run = 0; run < covered.length; run += 2) {
            for (let x = covered[run]; x < covered[run + 1]; x++) {
                if (x === solid[y][next]) {
                    const end = solid[y][next + 1];
                    coverage.fill(solidCoverage, row + x, row + end);
                    roundedArea += end - x;
                    next += 2;
                    x = end - 1;
                    continue;
                }
                const value = coverageAt(distanceToRuns(ink, x, y, reach, brush));
                coverage[row + x] = value;
                if (value >= 128)
                    roundedArea++;
            }
        }
    }
    // Preserve delicate glyphs if the requested radius would erase their stems.
    if (roundedArea < originalArea * 0.65)
        return;
    for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
            pixels[(y * width + x) * 4 + 3] = coverage[(y - top) * cropWidth + x - left];
        }
    }
}
