// Публикует dist/ в ветку gh-pages отдельным коммитом; рабочую ветку не трогает.
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), dist = join(ROOT, 'dist');
if (!existsSync(join(dist, 'index.html'))) throw new Error('Сначала npm run build');
const env = { ...process.env, GIT_DIR: join(ROOT, '.git'), GIT_WORK_TREE: dist, GIT_INDEX_FILE: join(ROOT, '.git', 'pages-index') };
const git = (...args) => execFileSync('git', args, { cwd: dist, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();

writeFileSync(join(dist, '.nojekyll'), '');
git('-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false', 'add', '-A', '-f', '.');
const commit = git('commit-tree', git('write-tree'), '-m', `Сборка ${git('rev-parse', '--short', 'HEAD')}`);
if (process.argv.includes('--dry')) console.log(`Готово к публикации: ${commit}, файлов ${git('ls-tree', '-r', '--name-only', commit).split('\n').length}`);
else { git('push', '-q', '-f', 'origin', `${commit}:refs/heads/gh-pages`); console.log('Опубликовано в gh-pages'); }
