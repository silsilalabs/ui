/**
 * W3C Design Tokens (DTCG) output, from the same tokens.json as the CSS and
 * React Native files. One file per token set, plus $themes.json and
 * $metadata.json in the multi-file layout that Penpot and Tokens Studio import,
 * and that Style Dictionary v4 reads as DTCG.
 */

const HEX_OR_RGB = /^(#[0-9a-f]{3,8}|rgba?\(.*\))$/i;
const PX = /^-?\d*\.?\d+px$/;

const typed = ($type, $value, $description) =>
  $description ? { $type, $value, $description } : { $type, $value };

function setPath(target, path, token) {
  let node = target;
  for (const segment of path.slice(0, -1)) {
    node[segment] ??= {};
    node = node[segment];
  }
  node[path[path.length - 1]] = token;
}

function cubicBezier(value) {
  const match = /^cubic-bezier\(([^)]+)\)$/.exec(value);
  return match ? match[1].split(',').map((part) => Number(part.trim())) : null;
}

/** Shared (theme-independent) tokens, grouped by kind. */
function coreSet(shared, deprecated) {
  const set = {};
  for (const [key, value] of Object.entries(shared)) {
    const note = deprecated[key] ? `Deprecated. ${deprecated[key]}` : undefined;
    if (String(value).endsWith('dp')) continue; // Android-only values
    let match;
    if ((match = /^space-(\d+)$/.exec(key))) {
      setPath(set, ['space', match[1]], typed('dimension', value));
    } else if ((match = /^radius-(.+)$/.exec(key))) {
      setPath(set, ['radius', match[1]], typed('dimension', value));
    } else if ((match = /^font-weight-(.+)$/.exec(key))) {
      setPath(set, ['font', 'weight', match[1]], typed('fontWeight', Number(value)));
    } else if ((match = /^font-(ui|mono)$/.exec(key))) {
      setPath(
        set,
        ['font', 'family', match[1]],
        typed(
          'fontFamily',
          String(value)
            .split(',')
            .map((name) => name.trim().replace(/^["']|["']$/g, '')),
        ),
      );
    } else if ((match = /^type-(.+)-(size|line)$/.exec(key))) {
      const isNumber = !PX.test(value) && !Number.isNaN(Number(value));
      setPath(
        set,
        ['type', match[1], match[2] === 'size' ? 'size' : 'line-height'],
        isNumber ? typed('number', Number(value)) : typed('dimension', value),
      );
    } else if ((match = /^z-(.+)$/.exec(key))) {
      setPath(set, ['z-index', match[1]], typed('number', Number(value)));
    } else if ((match = /^bp-(.+)$/.exec(key))) {
      setPath(set, ['breakpoint', match[1]], typed('dimension', value));
    } else if ((match = /^duration-(.+)$/.exec(key))) {
      setPath(set, ['duration', match[1]], typed('duration', value));
    } else if ((match = /^ease-(.+)$/.exec(key))) {
      const points = cubicBezier(value);
      if (points) setPath(set, ['easing', match[1]], typed('cubicBezier', points));
    } else if ((match = /^touch-target-(.+)$/.exec(key))) {
      setPath(set, ['touch-target', match[1]], typed('dimension', value));
    } else if (HEX_OR_RGB.test(String(value))) {
      setPath(set, ['color', key], typed('color', value, note));
    }
  }
  return set;
}

/** Colour roles for one theme. Shadows stay CSS-only (they are not single tokens). */
function colorSet(values, chartColors) {
  const set = { color: {} };
  for (const [key, value] of Object.entries(values)) {
    if (key === 'extends' || key.startsWith('shadow-')) continue;
    if (HEX_OR_RGB.test(String(value))) set.color[key] = typed('color', value);
  }
  // Every theme's focus ring follows its primary colour, as in the CSS.
  if (values.canvas !== undefined) set.color['focus-ring'] = typed('color', '{color.primary}');
  if (chartColors) {
    set.color.chart = Object.fromEntries(
      chartColors.map((value, index) => [String(index + 1), typed('color', value)]),
    );
  }
  return set;
}

const json = (value) => `${JSON.stringify(value, null, 2)}\n`;

/**
 * Returns [filename, content] pairs under dtcg/, for generate.mjs to write or check.
 * `resolvedModes` has black already merged over dark.
 */
export function buildDtcgOutputs({ shared, deprecated = {}, brands, charts }, resolvedModes) {
  const files = [['dtcg/core.json', json(coreSet(shared, deprecated))]];
  const modeSets = [];
  for (const mode of ['light', 'dark', 'black']) {
    const chart = mode === 'light' ? charts.light : charts.dark;
    files.push([`dtcg/mode/${mode}.json`, json(colorSet(resolvedModes[mode], chart))]);
    modeSets.push(`mode/${mode}`);
  }
  // The neutral brand uses the theme's own text and surfaces as its accents.
  const neutral = {
    color: {
      primary: typed('color', '{color.text}'),
      'on-primary': typed('color', '{color.canvas}'),
      secondary: typed('color', '{color.surface}'),
      'on-secondary': typed('color', '{color.text}'),
      'icon-bg': typed('color', '{color.text}'),
      'on-icon': typed('color', '{color.canvas}'),
    },
  };
  files.push(['dtcg/brand/neutral.json', json(neutral)]);
  const brandSets = ['brand/neutral'];
  for (const [name, entry] of Object.entries(brands)) {
    files.push([`dtcg/brand/${name}/light.json`, json(colorSet(entry.light))]);
    files.push([`dtcg/brand/${name}/dark.json`, json(colorSet(entry.dark))]);
    brandSets.push(`brand/${name}/light`, `brand/${name}/dark`);
  }

  const enabled = (sets) => Object.fromEntries(sets.map((set) => [set, 'enabled']));
  const themes = [];
  for (const mode of ['light', 'dark', 'black']) {
    themes.push({
      id: `neutral-${mode}`,
      name: `neutral ${mode}`,
      group: 'brand',
      selectedTokenSets: enabled(['core', `mode/${mode}`, 'brand/neutral']),
    });
    for (const name of Object.keys(brands)) {
      const brandMode = mode === 'light' ? 'light' : 'dark';
      themes.push({
        id: `${name}-${mode}`,
        name: `${name} ${mode}`,
        group: 'brand',
        selectedTokenSets: enabled(['core', `mode/${mode}`, `brand/${name}/${brandMode}`]),
      });
    }
  }
  files.push(['dtcg/$themes.json', json(themes)]);
  files.push(['dtcg/$metadata.json', json({ tokenSetOrder: ['core', ...modeSets, ...brandSets] })]);
  return files;
}
