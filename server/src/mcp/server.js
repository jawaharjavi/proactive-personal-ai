import 'dotenv/config';
import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {StdioServerTransport} from '@modelcontextprotocol/sdk/server/stdio.js';
import {z} from 'zod';
import {listRecentEmails,createDraft,sendDraft,getEmailById,getThread,gmailProfile} from '../email/gmail.js';
import {db} from '../store/db.js';

const server=new McpServer({name:'proactive-email-assistant',version:'1.0.0'});
const output=value=>({content:[{type:'text',text:JSON.stringify(value,null,2)}]});

server.tool('search_emails','Search recent Gmail messages and return email metadata.',{query:z.string().optional(),limit:z.number().int().min(1).max(50).optional()},async({query,limit})=>output((await listRecentEmails(limit||20,query||'newer_than:14d')).map(({id,threadId,subject,from,to,date,snippet})=>({id,threadId,subject,from,to,date,snippet}))));
server.tool('read_email','Read the content of one Gmail message by message ID.',{emailId:z.string()},async({emailId})=>output(await getEmailById(emailId)));
server.tool('read_thread','Read a Gmail conversation thread by thread ID.',{threadId:z.string()},async({threadId})=>{const thread=await getThread(threadId);const messages=await Promise.all((thread.messages||[]).map(message=>getEmailById(message.id)));return output({threadId,messages});});
server.tool('get_gmail_profile','Return the connected Gmail account profile.',{},async()=>output(await gmailProfile()));
server.tool('list_open_tasks','List actionable email tasks found by the proactive monitor.',{},async()=>output(db.prepare("SELECT id,title,summary,priority,due_at,status,suggested_action FROM tasks WHERE status='open' ORDER BY CASE priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END,created_at DESC").all()));
server.tool('create_email_draft','Create a Gmail draft. This tool never sends email.',{to:z.string().email(),subject:z.string(),body:z.string(),threadId:z.string().optional()},async args=>output({status:'draft_created',...(await createDraft(args)),approvalRequiredBeforeSend:true}));
server.tool('send_email_draft','Send an existing Gmail draft only after explicit user approval.',{draftId:z.string(),approved:z.literal(true)},async({draftId,approved})=>output({status:'sent',...(await sendDraft(draftId)),approved}));

await server.connect(new StdioServerTransport());
