import {convertGenerator} from './generator-import.mjs';
self.onmessage=event=>{try{self.postMessage({ok:true,data:convertGenerator(event.data)});}catch(error){self.postMessage({ok:false,error:error.message});}};
