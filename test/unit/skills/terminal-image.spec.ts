import { spawnSync } from 'node:child_process';
import {
    existsSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
} from 'vitest';

const script = fileURLToPath(new URL('../../../skills/terminal-image-create/scripts/terminal-image.mjs', import.meta.url));

describe('terminal-image', () => {
    let dir: string;
    let out: string;

    beforeEach(() => {
        dir = mkdtempSync(path.join(tmpdir(), 'terminal-image-'));
        out = path.join(dir, 'out.svg');
    });

    afterEach(() => {
        rmSync(dir, { recursive: true, force: true });
    });

    const run = (...args: string[]) => spawnSync(process.execPath, [script, '--out', out, '--cwd', dir, ...args], { encoding: 'utf8', timeout: 15_000 });
    const render = (capture: string, ...args: string[]) => {
        const input = path.join(dir, 'capture.txt');

        writeFileSync(input, capture);

        return run('--input', input, ...args);
    };

    it('keeps colours and escapes markup', () => {
        const result = render('\u001B[32mdone\u001B[39m <b> & more\n');

        expect(result.status, result.stderr).toBe(0);
        expect(result.stdout).toBe('done <b> & more\n');

        const svg = readFileSync(out, 'utf8');

        expect(svg).toContain('class="t-c2">done</text>');
        expect(svg).toContain('&lt;b&gt; &amp; more');
    });

    it('shows the final state of overwritten lines', () => {
        const result = render('10%\r100%\nstep 1\nstep 2\u001B[1A\r\u001B[2Kready\u001B[1B\n');

        expect(result.stdout).toBe('100%\nready\nstep 2\n');
    });

    it('selects lines', () => {
        expect(render('a\nb\nc\nd\n', '--from', '^b', '--to', '^c').stdout).toBe('b\nc\n');
        expect(render('a\n', '--from', 'missing').status).toBe(1);
    });

    it('shortens known directories', () => {
        expect(render(`${homedir()}/x\n${dir}/y\n`).stdout).toBe('~/x\n./y\n');
    });

    it.each(['mail someone@example.org', '/Users/somebody/project', 'at 192.168.1.20', `ghp_${'a'.repeat(36)}`])('writes no image that shows %s', (line) => {
        const result = render(`${line}\n`);

        expect(result.status).toBe(1);
        expect(result.stderr).toContain('private data');
        expect(existsSync(out)).toBe(false);
    });

    it.skipIf(process.platform === 'win32')('runs a command in a terminal and stops it', () => {
        const code = 'console.log(process.stdout.isTTY, process.stdout.columns);setInterval(() => {}, 1000)';
        const result = run('--cols', '60', '--prompt', 'demo', '--until', 'true', '--', process.execPath, '-e', code);

        expect(result.status, result.stderr).toBe(0);
        expect(result.stdout).toBe('$ demo\ntrue 60\n');
    });
});
