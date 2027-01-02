// Development only. Install with npm install --no-save --package-lock=false @resvg/resvg-js@2.6.2
const fs = require('node:fs');
const path = require('node:path');
const { Resvg } = require('@resvg/resvg-js');

const dir = path.join(__dirname, '..', 'icons');
const svg = fs.readFileSync(path.join(dir, 'mark.svg'));
for (const size of [16, 32, 48, 128]) {
  const icon = new Resvg(svg, { fitTo: { mode: 'width', value: size } });
  fs.writeFileSync(path.join(dir, `icon-${size}.png`), icon.render().asPng());
}
