import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js';
import {fileURLToPath} from 'node:url';

let client;
let connecting;
export async function connectMcp(){
  if(client)return client;
  if(connecting)return connecting;
  connecting=(async()=>{
    const env=Object.fromEntries(Object.entries(process.env).filter(([,value])=>value!==undefined));
    const transport=new StdioClientTransport({command:process.execPath,args:[fileURLToPath(new URL('./server.js',import.meta.url))],env});
    const instance=new Client({name:'proactive-personal-ai-api',version:'1.0.0'});
    await instance.connect(transport);
    client=instance;
    instance.onclose=()=>{client=null;};
    return instance;
  })();
  try{return await connecting;}finally{connecting=null;}
}
export async function callMcpTool(name,args={}){
  const active=await connectMcp();
  const result=await active.callTool({name,arguments:args});
  if(result.isError)throw new Error(result.content?.map(item=>item.text||'').join('\n')||`MCP tool ${name} failed`);
  const text=result.content?.find(item=>item.type==='text')?.text;
  if(!text)throw new Error(`MCP tool ${name} returned no content`);
  return JSON.parse(text);
}
