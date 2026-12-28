import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()&&f.name!=='sw.js')
const hash=createHash('sha256')
const urls=files.map(f=>{
 const path=f.parentPath+'/'+f.name
 hash.update(path).update(readFileSync(path))
 return path.replaceAll('\\','/').replace(/^dist\//,'./')
})
const src=readFileSync('worker.js','utf8')
writeFileSync('dist/sw.js','const version="'+hash.update(src).digest('hex').slice(0,16)+'", urls='+JSON.stringify(urls)+';\n'+src)
