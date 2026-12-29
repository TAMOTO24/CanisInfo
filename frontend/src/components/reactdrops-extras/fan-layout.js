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
export const fanDefaults = {
    cardWidth: 162,
    aspectRatio: 0.8,
    spacing: 0.69,
    curve: 0.14,
    tilt: 14.5,
    lift: 42,
    spread: 0.2,
    stackFrom: 'left',
};
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const radians = Math.PI / 180;
/** Resting pose of card `index`, relative to the middle of the fan (y down). */
function restPose(index, count, options) {
    const width = options.cardWidth, height = width / options.aspectRatio;
    const middle = (count - 1) / 2;
    const offset = index - middle;
    const share = offset / Math.max(1, middle); // -1 … 1 from the left edge to the right edge
    return {
        x: offset * Math.max(0, options.spacing) * width,
        y: Math.max(0, options.curve) * height * share * share,
        rotation: options.tilt * share,
    };
}
const signs = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
];
/** Outline of a card, with its vertical extent. */
function quad(pose, width, height) {
    const cos = Math.cos(pose.rotation * radians), sin = Math.sin(pose.rotation * radians);
    const xs = [], ys = [];
    for (const [signX, signY] of signs) {
        const dx = (signX * width) / 2, dy = (signY * height) / 2;
        xs.push(pose.x + dx * cos - dy * sin);
        ys.push(pose.y + dx * sin + dy * cos);
    }
    return { xs, ys, top: Math.min(...ys), bottom: Math.max(...ys) };
}
/** Rightmost (side 1) or leftmost (side -1) point of a quad on the line y. */
function edgeAt({ xs, ys }, y, side) {
    let best = side > 0 ? -Infinity : Infinity;
    for (let k = 0; k < 4; k++) {
        const j = (k + 1) & 3;
        const ay = ys[k], by = ys[j];
        if ((ay - y) * (by - y) > 0 || ay === by)
            continue;
        const x = xs[k] + ((y - ay) / (by - ay)) * (xs[j] - xs[k]);
        best = side > 0 ? Math.max(best, x) : Math.min(best, x);
    }
    return best;
}
/**
 * How far the `right` card overlaps into the `left` card horizontally, over
 * every height where both exist (negative when they are already apart).
 * Both edges are piecewise linear in y, so checking the vertex heights (the
 * shared top and bottom are two of them) is exact.
 */
function overlapWidth(left, right) {
    const top = Math.max(left.top, right.top);
    const bottom = Math.min(left.bottom, right.bottom);
    if (top >= bottom)
        return -Infinity;
    let overlap = -Infinity;
    const check = (y) => {
        if (y < top || y > bottom)
            return;
        const a = edgeAt(left, y, 1), b = edgeAt(right, y, -1);
        if (Number.isFinite(a) && Number.isFinite(b))
            overlap = Math.max(overlap, a - b);
    };
    left.ys.forEach(check);
    right.ys.forEach(check);
    return overlap;
}
/**
 * Side shifts for every possible active card, computed once per options
 * object: each side slides as one piece so the active card overlaps nothing
 * (outer cards can tilt farther into its space than the nearest one), then
 * opens `spread` more so the gap is always visible.
 */
const shiftCache = new WeakMap();
function sideShifts(count, options) {
    const cached = shiftCache.get(options);
    if (cached && cached.count === count)
        return cached;
    const width = options.cardWidth, height = width / options.aspectRatio;
    const gap = Math.max(0, options.spread) * width;
    const left = new Float64Array(count), right = new Float64Array(count);
    const poses = Array.from({ length: count }, (_, index) => restPose(index, count, options));
    const resting = poses.map((pose) => quad(pose, width, height));
    for (let active = 0; active < count; active++) {
        const { x, y } = poses[active];
        const lifted = quad({ x, y: y - options.lift, rotation: 0 }, width, height);
        let l = 0, r = 0;
        for (let i = 0; i < count; i++) {
            if (i === active)
                continue;
            if (i > active)
                r = Math.max(r, overlapWidth(lifted, resting[i]));
            else
                l = Math.max(l, overlapWidth(resting[i], lifted));
        }
        left[active] = l + gap;
        right[active] = r + gap;
    }
    const result = { count, left, right };
    shiftCache.set(options, result);
    return result;
}
/**
 * Pose of card `index` with card `active` selected (-1 for none).
 * Coordinates are relative to the middle of the fan, in layout pixels;
 * y grows downward. Reuse the same options object to keep it O(1).
 */
export function fanPose(index, count, options, active = -1) {
    const pose = restPose(index, count, options);
    if (active < 0 || active >= count)
        return pose;
    if (index === active)
        return { x: pose.x, y: pose.y - options.lift, rotation: 0 };
    const shifts = sideShifts(count, options);
    pose.x += index > active ? shifts.right[active] : -shifts.left[active];
    return pose;
}
/** Card whose horizontal slot holds `t` (0 … 1 across the fan). */
export function fanSlot(t, count) {
    return clamp(Math.floor(clamp(t, 0, 0.9999) * count), 0, Math.max(0, count - 1));
}
/** Paint order at rest: one side in front. */
export function fanLayer(index, count, options) {
    return options.stackFrom === 'right' ? index : count - 1 - index;
}
/** True when neighboring cards overlap at rest (so Front cards is visible). */
export function fanOverlaps(count, options) {
    if (count < 2)
        return false;
    const width = options.cardWidth, height = width / options.aspectRatio;
    const at = (index) => quad(restPose(index, count, options), width, height);
    for (let i = 1; i < count; i++)
        if (overlapWidth(at(i - 1), at(i)) > 0)
            return true;
    return false;
}
/** Half-extents of a rotated card. */
function extents(rotation, width, height) {
    const c = Math.abs(Math.cos(rotation * radians)), s = Math.abs(Math.sin(rotation * radians));
    return { x: (c * width + s * height) / 2, y: (s * width + c * height) / 2 };
}
/**
 * Fits the resting fan to the available width; while a card is active its
 * neighbors may extend past the sides (the component stops clipping
 * horizontally), so hover never shrinks the fan. Height reserves the active
 * card's rise. Spacing compresses first (down to 40%, solved exactly: the
 * fan's half-width is linear in spacing), then cards scale down.
 * O(n) per call.
 */
export function fanLayout(availableWidth, count, input) {
    const width = Math.max(40, input.cardWidth), aspectRatio = clamp(input.aspectRatio, 0.3, 3), height = width / aspectRatio;
    const padding = 16;
    const available = Math.max(1, availableWidth - padding * 2);
    const middle = (count - 1) / 2;
    // Each card reaches |offset|·spacing·width + its rotated half-width; the
    // largest spacing that fits is the smallest of those per-card solutions.
    const requested = Math.max(0, input.spacing);
    let spacing = requested;
    for (let i = 0; i < count; i++) {
        const offset = Math.abs(i - middle);
        if (!offset)
            continue;
        const edge = extents(input.tilt * ((i - middle) / Math.max(1, middle)), width, height).x;
        spacing = Math.min(spacing, (available / 2 - edge) / (offset * width));
    }
    spacing = clamp(spacing, requested * 0.4, requested);
    const options = { ...input, cardWidth: width, aspectRatio, spacing };
    let half = 1, top = 0, restTop = Infinity, bottom = 0;
    for (let i = 0; i < count; i++) {
        const pose = restPose(i, count, options);
        const e = extents(pose.rotation, width, height);
        half = Math.max(half, Math.abs(pose.x) + e.x);
        restTop = Math.min(restTop, pose.y - e.y);
        top = Math.min(top, pose.y - e.y, pose.y - options.lift - height / 2);
        bottom = Math.max(bottom, pose.y + e.y);
    }
    if (!count)
        restTop = 0;
    const fit = Math.min(1, available / (half * 2));
    return {
        fit,
        width: width * fit,
        height: height * fit,
        /** Middle of the fan inside the stage, in pixels. */
        originX: availableWidth / 2,
        originY: -top * fit + padding,
        stageHeight: (bottom - top) * fit + padding * 2,
        /** Vertical band of the resting cards inside the stage (hover hit area). */
        bandTop: padding + (restTop - top) * fit,
        bandBottom: padding + (bottom - top) * fit,
        /** Effective spacing after fitting (equal to the request when it fits). */
        spacing,
        options,
    };
}
