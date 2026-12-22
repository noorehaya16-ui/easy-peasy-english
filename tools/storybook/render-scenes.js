// Renders scenes3d.src.js to assets/scenes/*.webp. NODE_MODULES=/path node render-scenes.js [id ...]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), NM = process.env.NODE_MODULES;
const sharp = require(NM + '/sharp'), OUT = path.join(__dirname, '../../plugins/easy-peasy-storybook/assets/scenes');
(async () => {
	fs.mkdirSync(OUT, { recursive: true });
	const js = require(NM + '/esbuild').buildSync({ entryPoints: [__dirname + '/scenes3d.src.js'], bundle: true, write: false, format: 'iife', nodePaths: [NM] }).outputFiles[0].text;
	const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
	p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text()));
	await p.setContent('<body></body>'); await p.addScriptTag({ content: js });
	for (const id of process.argv[2] ? process.argv.slice(2) : (await p.evaluate(() => IDS)).filter(x => x !== 'plain')) {
		const u = await p.evaluate(i => RENDER(i), id).catch(e => console.log(id, e.message)); if (!u) continue;
		await sharp(Buffer.from(u.split(',')[1], 'base64')).webp({ quality: 80 }).toFile(OUT + '/' + id + '.webp');
	}
	await b.close(); console.log(fs.readdirSync(OUT).length, 'scenes');
})();
