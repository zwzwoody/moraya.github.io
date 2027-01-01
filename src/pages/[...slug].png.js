import {posts} from '../posts.js'
import {readFileSync} from 'node:fs'

export function getStaticPaths(){
  return posts.flatMap(post=>post.images.map(({image,path})=>({
    params:{slug:post.slug+'/'+image.slice(0,-4)},props:{path}
  })))
}
export function GET({props}){
  return new Response(readFileSync(props.path),{headers:{'Content-Type':'image/png'}})
}
