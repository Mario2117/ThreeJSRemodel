// Build the same application in memory with all lazy chunks embedded for file://.
import {build} from 'vite'
import {writeFile} from 'node:fs/promises'
const result=await build({
  build:{write:false,modulePreload:false,cssCodeSplit:false,rollupOptions:{output:{inlineDynamicImports:true}}}
})
const outputs=result.output
const js=outputs.find(o=>o.type==='chunk'&&o.isEntry)
const css=outputs.find(o=>o.fileName.endsWith('.css'))
if(!js||!css||js.imports.length||js.dynamicImports.length)throw Error('Faltan recursos para la copia local')
const html=`<!doctype html>
<html lang="es-MX" data-stand>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Estación de fútbol · My Room Studio</title>
<style>${css.source}</style>
</head>
<body style="margin:0"><div id="root"></div>
<script type="module">${js.code.replace(/<\/script/gi,'<\\/script')}</script>
</body>
</html>`
await writeFile('Stand-local.html',html)
await writeFile('Planta-local.html',html.replace('data-stand>', 'data-plan>').replace('Estación de fútbol · My Room Studio','Planta · My Room Studio'))
