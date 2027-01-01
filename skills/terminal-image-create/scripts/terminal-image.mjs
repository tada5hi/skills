#!/usr/bin/env node
// Runs a command in a real terminal and writes what it printed as an SVG window for light and dark pages.
import { spawn, spawnSync } from 'node:child_process';
import {
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    realpathSync,
    rmSync,
    writeFileSync,
} from 'node:fs';
import { 
    homedir, 
    hostname, 
    tmpdir, 
    userInfo, 
} from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const USAGE = `Usage: terminal-image.mjs --out <file.svg> [options] -- <command> [args...]
       terminal-image.mjs --out <file.svg> [options] --input <capture.txt>

--cwd <dir>          Run the command there (default: current directory)
--prompt <text>      Command line to show when it differs from the one that runs
--no-prompt          Show the output only
--title <text>       Title bar text
--cols <n>           Terminal width in characters (default: 80)
--from <regex>       First output line to show
--to <regex>         Last output line to show
--until <regex>      Stop the command once its output matches, for servers and watchers
--timeout <seconds>  Give up after this long (default: 60)
--replace <a=b>      Replace text in the output, repeatable
--no-backdrop        Leave out the gradient around the window
--theme <file.json>  Colours: { "backdrop": [from, to], "light": { "bg": … }, "dark": { … } }
--save <file>        Keep the cleaned capture, to render it again with --input
--preview <dir>      Also render light.png and dark.png with Chrome`;

const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
        out: { type: 'string' },
        input: { type: 'string' },
        cwd: { type: 'string', default: process.cwd() },
        prompt: { type: 'string' },
        'no-prompt': { type: 'boolean', default: false },
        'no-backdrop': { type: 'boolean', default: false },
        title: { type: 'string', default: '' },
        cols: { type: 'string', default: '80' },
        from: { type: 'string' },
        to: { type: 'string' },
        until: { type: 'string' },
        timeout: { type: 'string', default: '60' },
        replace: {
            type: 'string', 
            multiple: true, 
            default: [], 
        },
        theme: { type: 'string' },
        save: { type: 'string' },
        preview: { type: 'string' },
    },
});

const fail = (message) => {
    process.stderr.write(`error: ${message}\n`);
    process.exit(1);
};

if (!values.out || (!values.input && positionals.length === 0)) {
    fail(`missing arguments\n${USAGE}`);
}

const COLS = Number(values.cols);

if (!Number.isSafeInteger(COLS) || COLS < 20 || COLS > 200) {
    fail('--cols must be a whole number from 20 to 200');
}

// eslint-disable-next-line no-control-regex
const ESCAPES = /\u001B\[[0-9;?]*[ -/]*[@-~]|\u001B\][^\u0007\u001B]*(?:\u0007|\u001B\\)|\u001B[()][A-Z0-9]|\u001B./g;
const strip = (text) => text.replace(ESCAPES, '').replaceAll('\r', '');
const quote = (word) => (/^[\w@%+=:,./-]+$/.test(word) ? word : `'${word.replaceAll('\'', '\'\\\'\'')}'`);

// --- capture

function capture() {
    if (process.platform === 'win32') {
        fail('capturing needs the "script" command of macOS or Linux; pass a capture with --input');
    }

    const command = `stty cols ${COLS} rows 50; exec ${positionals.map(quote).join(' ')}`;
    const args = process.platform === 'darwin' ?
        ['-q', '/dev/null', 'sh', '-c', command] :
        ['-qec', command, '/dev/null'];
    const env = {
        ...process.env, 
        TERM: 'xterm-256color', 
        COLUMNS: String(COLS), 
    };

    // CI and NO_COLOR would change what a reader sees in their own terminal.
    delete env.CI;
    delete env.NO_COLOR;

    return new Promise((resolve) => {
        const child = spawn('script', args, {
            cwd: values.cwd,
            env,
            detached: true,
            stdio: ['ignore', 'pipe', 'inherit'],
        });
        const until = values.until && new RegExp(values.until);
        let output = '';
        let stopped = false;
        const stop = () => {
            stopped = true;

            // The command leads a session of its own, so closing its terminal is what reaches all of it.
            child.kill('SIGTERM');
            setTimeout(() => child.kill('SIGKILL'), 3000).unref();
        };
        const timer = setTimeout(() => {
            stop();
            fail(`the command did not finish within ${values.timeout}s; use --until for servers and watchers`);
        }, Number(values.timeout) * 1000);

        child.on('error', () => fail('the "script" command is missing'));
        child.stdout.setEncoding('utf8').on('data', (chunk) => {
            if (stopped) {
                return;
            }

            output += chunk;

            if (until?.test(strip(output))) {
                stop();
            }
        });
        child.on('close', (code) => {
            clearTimeout(timer);

            if (until && !stopped) {
                fail(`the command ended before its output matched --until:\n${strip(output)}`);
            }

            if (!stopped && code) {
                process.stderr.write(`note: the command exited with ${code}\n`);
            }

            // macOS echoes the end of the empty input.
            resolve(output.replace(/^\^D[\b]+/, ''));
        });
    });
}

// --- clean

function resolveAll(directory) {
    return existsSync(directory) ? [directory, realpathSync(directory)] : [directory];
}

function clean(text) {
    const known = [
        ...resolveAll(path.resolve(values.cwd)).map((directory) => [directory, '.']),
        ...resolveAll(homedir()).map((directory) => [directory, '~']),
        ...resolveAll(tmpdir().replace(/\/$/, '')).map((directory) => [directory, '/tmp']),
    ].filter(([from]) => from.length > 1).toSorted((a, b) => b[0].length - a[0].length);
    let result = text;

    for (const entry of values.replace) {
        const at = entry.indexOf('=');

        if (at < 1) {
            fail(`--replace needs <a=b>, got ${entry}`);
        }

        result = result.replaceAll(entry.slice(0, at), entry.slice(at + 1));
    }

    for (const [from, to] of known) {
        result = result.replaceAll(`file://${from}`, to).replaceAll(from, to);
    }

    return result;
}

function findPrivate(text) {
    const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const patterns = [
        new RegExp(`\\b${escape(userInfo().username)}\\b`, 'i'),
        new RegExp(`\\b${escape(hostname().split('.')[0])}\\b`, 'i'),
        /\/(?:Users|home)\/[^/\s]+/,
        /\/var\/folders\//,
        /\b(?:10|192\.168|172\.(?:1[6-9]|2\d|3[01]))(?:\.\d{1,3}){2,3}\b/,
        /\b(?:gh[opsu]_|github_pat_|npm_|sk-|xox[bp]-|AKIA)[\w-]{12,}/,
        /[\w.+-]+@[\w-]+\.[a-z]{2,}/i,
    ];

    return text.split('\n').filter((line) => patterns.some((pattern) => pattern.test(line)));
}

// --- screen: enough of a terminal to apply progress bars and spinners

const WIDE = /\p{Emoji_Presentation}|[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE6F\uFF00-\uFF60]/u;
const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });

function extended(codes) {
    const mode = codes.shift();

    if (mode === 2) {
        return `#${codes.splice(0, 3).map((value) => value.toString(16).padStart(2, '0')).join('')}`;
    }

    const index = codes.shift();

    if (index < 16) {
        return `c${index}`;
    }

    const level = (value) => (value ? value * 40 + 55 : 0);
    const rgb = index >= 232 ?
        Array.from({ length: 3 }, () => (index - 232) * 10 + 8) :
        [Math.floor((index - 16) / 36), Math.floor((index - 16) / 6) % 6, (index - 16) % 6].map(level);

    return `#${rgb.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

function restyle(style, params) {
    const codes = (params || '0').split(';').map(Number);
    let next = { ...style };

    while (codes.length > 0) {
        const code = codes.shift();

        if (code === 0) {
            next = {};
        } else if (code === 1) {
            next.bold = true;
        } else if (code === 2) {
            next.dim = true;
        } else if (code === 3) {
            next.italic = true;
        } else if (code === 4) {
            next.underline = true;
        } else if (code === 22) {
            next.bold = next.dim = false;
        } else if (code === 23) {
            next.italic = false;
        } else if (code === 24) {
            next.underline = false;
        } else if (code === 38) {
            next.color = extended(codes);
        } else if (code === 48) {
            extended(codes);
        } else if (code === 39) {
            next.color = undefined;
        } else if (code >= 30 && code <= 37) {
            next.color = `c${code - 30}`;
        } else if (code >= 90 && code <= 97) {
            next.color = `c${code - 82}`;
        }
    }

    return next;
}

function draw(text) {
    const rows = [];
    let [x, y, style] = [0, 0, {}];
    const row = () => {
        while (rows.length <= y) {
            rows.push([]);
        }

        return rows[y];
    };
    const write = (part) => {
        for (const { segment } of segmenter.segment(part)) {
            if (segment === '\n' || segment === '\r\n') {
                row();
                y += 1;
                x = 0;
            } else if (segment === '\r') {
                x = 0;
            } else if (segment === '\b') {
                x = Math.max(0, x - 1);
            } else if (segment === '\t') {
                x = Math.min(COLS - 1, x + 8 - (x % 8));
            } else if (segment >= ' ') {
                const size = WIDE.test(segment) ? 2 : 1;

                if (x + size > COLS) {
                    row().wrapped = true;
                    y += 1;
                    x = 0;
                }

                row()[x] = {
                    char: segment, 
                    size, 
                    ...style, 
                };

                if (size === 2) {
                    row()[x + 1] = {
                        char: '', 
                        size: 0, 
                        ...style, 
                    };
                }

                x += size;
            }
        }
    };
    let last = 0;

    for (const match of text.matchAll(ESCAPES)) {
        write(text.slice(last, match.index));
        last = match.index + match[0].length;

        // eslint-disable-next-line no-control-regex
        const [, params, final] = /^\u001B\[([0-9;?]*)[ -/]*([@-~])$/.exec(match[0]) ?? [];
        const count = Number.parseInt(params, 10) || 0;

        if (final === 'm') {
            style = restyle(style, params);
        } else if (final === 'A') {
            y = Math.max(0, y - (count || 1));
        } else if (final === 'B') {
            y += count || 1;
        } else if (final === 'C') {
            x = Math.min(COLS - 1, x + (count || 1));
        } else if (final === 'D') {
            x = Math.max(0, x - (count || 1));
        } else if (final === 'G') {
            x = Math.max(0, count - 1);
        } else if (final === 'K') {
            if (count === 2) {
                rows[y] = [];
            } else if (count === 0) {
                row().length = Math.min(row().length, x);
            }
        } else if (final === 'H') {
            // Only full-screen interfaces place the cursor; the last screen is what stays.
            const [line, column] = params.split(';').map(Number);

            y = Math.max(0, (line || 1) - 1);
            x = Math.max(0, (column || 1) - 1);
        } else if (final === 'J') {
            if (count >= 2) {
                rows.length = 0;
            } else {
                rows.length = Math.min(rows.length, y + 1);
                row().length = Math.min(row().length, x);
            }
        }
    }

    write(text.slice(last));

    return rows;
}

const plain = (row) => Array.from(row, (cell) => cell?.char ?? ' ').join('').trimEnd();

function select(rows) {
    const from = values.from ? rows.findIndex((row) => new RegExp(values.from).test(plain(row))) : 0;

    if (from < 0) {
        fail(`no output line matches --from ${values.from}`);
    }

    const to = values.to ? rows.findIndex((row, index) => index >= from && new RegExp(values.to).test(plain(row))) : rows.length - 1;

    if (values.to && to < 0) {
        fail(`no output line matches --to ${values.to}`);
    }

    const shown = rows.slice(from, to + 1);

    while (shown.length > 0 && !plain(shown.at(-1))) {
        shown.pop();
    }

    while (shown.length > 0 && !plain(shown[0])) {
        shown.shift();
    }

    return shown;
}

// --- svg

// The window of the Nuxt CLI release notes, in GitHub's own light and dark colours.
const THEME = {
    backdrop: ['#285994', '#4f007e'],
    light: {
        bg: '#ffffff',
        fg: '#24292f',
        chrome: '#f6f8fa',
        dot: '#d0d7de',
        prompt: '#57606a',
        ansi: ['#24292f', '#cf222e', '#116329', '#8a6300', '#0969da', '#8250df', '#1b7c83', '#57606a', '#57606a', '#a40e26', '#0e7a34', '#7d4e00', '#0550ae', '#6639ba', '#136c72', '#24292f'],
    },
    dark: {
        bg: '#0d1117',
        fg: '#c9d1d9',
        chrome: '#161b22',
        dot: '#30363d',
        prompt: '#8b949e',
        ansi: ['#c9d1d9', '#ff7b72', '#3fb950', '#d29922', '#58a6ff', '#bc8cff', '#39c5cf', '#b1bac4', '#8b949e', '#ffa198', '#56d364', '#e3b341', '#79c0ff', '#d2a8ff', '#56d4dd', '#f0f6fc'],
    },
};
const [CHAR, LINE, PAD, BAR] = [8.4, 19.6, 16, 32];

function render(rows, theme) {
    const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
    const variables = ({ ansi, ...colors }) => [
        ...Object.entries(colors),
        ...ansi.map((value, index) => [`c${index}`, value]),
    ].map(([name, value]) => `--${name}:${value}`).join(';');
    const margin = values['no-backdrop'] ? 0 : 32;
    const width = Math.ceil(COLS * CHAR + PAD * 2);
    const height = Math.ceil(BAR + PAD * 2 + rows.length * LINE);
    const attributes = (cell) => {
        const classes = [
            cell.color && !cell.color.startsWith('#') && `t-${cell.color}`,
            cell.bold && 't-bold',
            cell.dim && 't-dim',
            cell.italic && 't-italic',
            cell.underline && 't-underline',
        ].filter(Boolean).join(' ');

        return `${classes && ` class="${classes}"`}${cell.color?.startsWith('#') ? ` style="fill:${cell.color}"` : ''}`;
    };
    const text = rows.map((row, index) => {
        const spans = [];

        Array.from(row, (cell) => cell ?? { char: ' ', size: 1 }).forEach((cell, column) => {
            const key = attributes(cell);
            const last = spans.at(-1);

            if (last?.key === key) {
                last.text += cell.char;
                last.size += cell.size;
            } else {
                spans.push({
                    key,
                    text: cell.char,
                    size: cell.size,
                    column,
                });
            }
        });

        return spans.filter((span) => span.text.trim()).map((span) => {
            const lead = span.text.length - span.text.trimStart().length;
            const size = span.size - (span.text.length - span.text.trim().length);

            // textLength keeps the columns aligned in whatever monospace font the reader has.
            return `<text x="${(PAD + (span.column + lead) * CHAR).toFixed(1)}" y="${(BAR + PAD + index * LINE + 14.7).toFixed(1)}" textLength="${(size * CHAR).toFixed(1)}"${span.key}>${escape(span.text.trim())}</text>`;
        }).join('');
    }).filter(Boolean).join('\n');

    const used = [...new Set(rows.flatMap((row) => Array.from(row, (cell) => cell?.color)))].filter((color) => color && !color.startsWith('#'));
    const [outerWidth, outerHeight] = [width + margin * 2, height + margin * 2];
    const backdrop = margin ?
        `<defs><linearGradient id="terminal-backdrop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${theme.backdrop[0]}"/><stop offset="1" stop-color="${theme.backdrop[1]}"/></linearGradient></defs>
<rect width="${outerWidth}" height="${outerHeight}" fill="url(#terminal-backdrop)"/>
` :
        '';
    // Without the backdrop, a white window on a white page needs an edge.
    const edge = margin ? '' : `<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="8" style="fill:none;stroke:var(--dot)"/>\n`;

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${outerWidth}" height="${outerHeight}" viewBox="0 0 ${outerWidth} ${outerHeight}" role="img" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,'DejaVu Sans Mono',monospace" font-size="14">
<title>${escape(values.title || values.prompt || positionals.join(' ') || 'Terminal')}</title>
<style>
svg{${variables(theme.light)}}
@media(prefers-color-scheme:dark){svg{${variables(theme.dark)}}}
text{fill:var(--fg);white-space:pre}
${used.map((name) => `.t-${name}{fill:var(--${name})}`).join('')}
.t-bold{font-weight:700}.t-dim{opacity:.7}.t-italic{font-style:italic}.t-underline{text-decoration:underline}
</style>
${backdrop}<g transform="translate(${margin},${margin})">
<rect width="${width}" height="${height}" rx="8" style="fill:var(--bg)"/>
<path d="M0 ${BAR}V8a8 8 0 0 1 8-8H${width - 8}a8 8 0 0 1 8 8V${BAR}Z" style="fill:var(--chrome)"/>
<g style="fill:var(--dot)"><circle cx="18" cy="16" r="5"/><circle cx="36" cy="16" r="5"/><circle cx="54" cy="16" r="5"/></g>
<text x="${width / 2}" y="20" text-anchor="middle" font-size="12" opacity=".6">${escape(values.title)}</text>
${edge}${text}
</g>
</svg>
`;
}

function preview(file, directory) {
    const chrome = [
        process.env.CHROME,
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
        '/usr/bin/google-chrome',
        '/usr/bin/chromium',
        '/usr/bin/chromium-browser',
    ].find((entry) => entry && existsSync(entry));

    if (!chrome) {
        fail('no Chrome or Chromium found for --preview; set CHROME=/path/to/binary');
    }

    mkdirSync(directory, { recursive: true });

    const work = mkdtempSync(path.join(tmpdir(), 'terminal-image-'));
    const [, width, height] = /width="(\d+)" height="(\d+)"/.exec(readFileSync(file, 'utf8'));

    for (const [name, background, scheme] of [['light', '#ffffff', 1], ['dark', '#0d1117', 0]]) {
        const page = path.join(work, `${name}.html`);
        const image = path.resolve(directory, `${name}.png`);

        writeFileSync(page, `<body style="margin:0;padding:16px;background:${background}"><img src="${pathToFileURL(path.resolve(file)).href}">`);
        spawnSync(chrome, [
            '--headless=new',
            '--disable-gpu',
            '--hide-scrollbars',
            `--user-data-dir=${path.join(work, 'profile')}`,
            `--window-size=${Number(width) + 32},${Number(height) + 32}`,
            `--blink-settings=preferredColorScheme=${scheme}`,
            `--screenshot=${image}`,
            pathToFileURL(page).href,
        ], { stdio: 'ignore', timeout: 30_000 });
        process.stderr.write(`preview: ${image}\n`);
    }

    rmSync(work, {
        recursive: true, 
        force: true, 
        maxRetries: 3, 
    });
}

const captured = clean(values.input ? readFileSync(values.input, 'utf8') : await capture());

if (values.save) {
    writeFileSync(values.save, captured);
}

const output = select(draw(captured));

if (output.length === 0) {
    fail('the command printed nothing');
}

const showsPrompt = !values['no-prompt'] && (values.prompt || positionals.length > 0);
const prompt = showsPrompt ? draw(`\u001B[1m$ ${clean(values.prompt ?? positionals.map(quote).join(' '))}`) : [];

if (showsPrompt) {
    prompt[0][0].color = 'prompt';
}

const rows = [...prompt, ...output];
// Wrapped rows are joined, so that a path across two lines is still found.
const content = rows.map((row) => plain(row) + (row.wrapped ? '' : '\n')).join('');
const leaks = findPrivate(`${content}\n${values.title}`);

if (leaks.length > 0) {
    fail(`the image would show private data. Hide it with --replace, or cut it with --from and --to:\n${leaks.join('\n')}`);
}

const custom = values.theme ? JSON.parse(readFileSync(values.theme, 'utf8')) : {};

mkdirSync(path.dirname(path.resolve(values.out)), { recursive: true });
writeFileSync(values.out, render(rows, {
    backdrop: custom.backdrop ?? THEME.backdrop, 
    light: { ...THEME.light, ...custom.light }, 
    dark: { ...THEME.dark, ...custom.dark }, 
}));

if (values.preview) {
    preview(values.out, values.preview);
}

process.stdout.write(content);
