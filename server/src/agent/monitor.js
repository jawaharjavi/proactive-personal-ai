import crypto from 'node:crypto';
import {db} from '../store/db.js';
import {callMcpTool} from '../mcp/client.js';
import {analyzeEmail} from './analyzer.js';
const now=()=>new Date().toISOString();
export async function scanInbox(){
  const metadata=await callMcpTool('search_emails',{limit:30,query:'newer_than:14d -category:promotions'});
  let created=0;
  for(const item of metadata){
    if(db.prepare('SELECT 1 FROM processed_emails WHERE email_id=?').get(item.id))continue;
    const email=await callMcpTool('read_email',{emailId:item.id});
    if(email.threadId){const thread=await callMcpTool('read_thread',{threadId:email.threadId});email.threadContext=(thread.messages||[]).slice(-6).map(message=>`From: ${message.from}\\nSubject: ${message.subject}\\nDate: ${message.date}\\n${message.body}`).join('\\n\\n').slice(0,12000);}
    const result=await analyzeEmail(email);
    db.prepare('INSERT OR IGNORE INTO processed_emails(email_id,processed_at) VALUES(?,?)').run(email.id,now());
    if(!result.actionable)continue;
    const id=crypto.randomUUID();
    db.prepare(`INSERT INTO tasks(id,email_id,thread_id,title,summary,priority,due_at,status,suggested_action,created_at,updated_at) VALUES(?,?,?,?,?,?,?,'open',?,?,?)`).run(id,email.id,email.threadId,result.title||email.subject,result.summary||email.snippet,result.priority||'medium',result.dueHint||null,result.suggestedAction||'Review email',now(),now());
    db.prepare('INSERT INTO notifications(id,task_id,title,body,created_at) VALUES(?,?,?,?,?)').run(crypto.randomUUID(),id,`Action needed: ${email.subject}`,result.reason||result.summary||'This email may need your attention.',now());
    created++;
  }
  return {scanned:metadata.length,newTasks:created};
}
export function startMonitor(){const minutes=Math.max(1,Number(process.env.POLL_INTERVAL_MINUTES||5));setInterval(()=>scanInbox().catch(e=>console.error('[monitor]',e.message)),minutes*60*1000);}
