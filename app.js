'use strict';

const $ = (id) => document.getElementById(id);
const searchBox = () => document.querySelector('input#search');
document.head.insertAdjacentHTML('beforeend','<style id="list-view-style">.grid.list{border-collapse:separate;border-spacing:0 6px}.grid.list thead th{border:0;background:transparent}.grid.list tbody td{border:0;border-top:1px solid var(--edge);border-bottom:1px solid var(--edge);padding-top:12px;padding-bottom:12px;background:var(--surface,#fff)}.grid.list tbody td:first-child{border-left:1px solid var(--edge);border-radius:8px 0 0 8px}.grid.list tbody td:last-child{border-right:1px solid var(--edge);border-radius:0 8px 8px 0}.grid.list tbody td:nth-child(2){font-weight:600}</style>');
const nonNegativeFields = [['revenue','Annual Revenue'],['employees','No. of Employees'],['amount','Amount'],['duration','Duration']];
const escape = (value = '') => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;
const iso = (date) => [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
const pipelineTemplate = ['Qualification','Needs Analysis','Proposal/Price Quote','Negotiation/Review','Closed Won','Closed Lost'];
const zohoSalesStages = [
  'Qualification','Needs Analysis','Value Proposition','Identify Decision Makers',
  'Proposal/Price Quote','Negotiation/Review','Closed Won','Closed Lost','Closed Lost to Competition',
];
const leadStatuses = ['', 'Attempted to Contact', 'Contact in Future', 'Contacted', 'Junk Lead', 'Lost Lead', 'Not Contacted', 'Pre-Qualified', 'Not Qualified'];
const leadSources = ['', 'Advertisement', 'Cold Call', 'Employee Referral', 'External Referral', 'Online Store', 'Partner', 'Public Relations', 'Sales Email Alias', 'Seminar Partner', 'Internal Seminar', 'Trade Show', 'Web Download', 'Web Research', 'Chat', 'X (Twitter)', 'Facebook'];
const courseInquiryFields = [
  {label:'Course Opted',type:'text'},
  {label:'Disposition',type:'picklist',options:['Follow-Up','No Answer','Call Back']},
  {label:'Assigned to ISM',type:'text'},
  {label:'Assigned to Sales',type:'text'},
  {label:'Call Counter',type:'number'},
  {label:'Ad ID',type:'text'},
  {label:'Ad Name',type:'text'},
  {label:'Audience ID',type:'text'},
  {label:'Audience Name',type:'text'},
  {label:'Campaign ID',type:'text'},
];
const addressFields = [['Street','street'],['City','city'],['State','state'],['ZIP Code','zip'],['Country','country']];
const reminderOffsets = {'On due date':0,'1 day before':1,'2 days before':2};
const activityTypeFields = {
  Calls:[['Call Type','callType',['Outbound','Inbound','Missed']],['Call Start Time','startTime','time'],['Duration (minutes)','duration','number'],['Call Result','callResult',['','Interested','Not interested','No response','Busy','Requested callback']]],
  Events:[['Start Time','startTime','time'],['End Time','endTime','time'],['Location','location'],['Participants','participants']],
};
const activityReminderFields = [
  ['Reminder','reminder',['',...Object.keys(reminderOffsets)]],['Reminder time','reminderTime','time'],
];
let data = {
  leads:[], contacts:[], companies:[], products:[], deals:[], activities:[], users:[],
  components:[], fields:{}, views:{}, stages:[], notes:{},
  pipelines:[], dashboards:['Overview'], preferences:{}
};

const forms = {
  leads:{
    label:'Lead',title:'All Leads',name:(r)=>[r.first,r.last].filter(Boolean).join(' '),
    cols:[['Lead Name','last'],['Company','company'],['Email','email'],['Phone','phone'],['Lead Source','source'],['Lead Status','status'],['Score','score'],['Persona','persona'],['Lead Owner','owner']],
    fields:[
      ['First Name','first'],['Last Name','last','required'],['Company','company','required'],['Title','title'],
      ['Email','email','email'],['Phone','phone','tel'],['Mobile','mobile','tel'],['Website','website'],
      ['Lead Source','source',leadSources],['Lead Status','status',leadStatuses],['Industry','industry'],
      ['Rating','rating'],['Annual Revenue','revenue','number'],['No. of Employees','employees','number'],['Description','description','textarea'],
    ],
  },
  contacts:{label:'Contact',title:'All Contacts',name:(r)=>[r.first,r.last].filter(Boolean).join(' '),cols:[['Contact Name','last'],['Company Name','company'],['Email','email'],['Phone','phone'],['Score','score'],['Persona','persona'],['Contact Owner','owner']],fields:[['First Name','first'],['Last Name','last','required'],['Title','title'],['Email','email','email'],['Company Name','company'],['Mobile','phone','tel'],['Related Contact','relatedContact'],['Relationship','relationship',['','Parent','Guardian','Child','Student','Spouse','Sibling','Manager','Colleague']],['Description','description','textarea']]},
  companies:{label:'Company',title:'All Companies',cols:[['Company Name','name'],['Parent Company','parentCompany'],['Phone','phone'],['Website','website'],['Company Owner','owner']],fields:[['Company Name','name','required'],['Parent Company','parentCompany'],['Phone','phone','tel'],['Website','website'],['Industry','industry'],['Description','description','textarea']]},
  products:{label:'Product',title:'All Products',cols:[['Product Name','name'],['Product Code','code'],['Unit Price','amount'],['Product Active','status'],['Product Owner','owner']],fields:[['Product Name','name','required'],['Product Code','code'],['Unit Price','amount','number'],['Product Active','status',['Active','Inactive']],['Description','description','textarea']]},
  deals:{label:'Deal',title:'All Deals',cols:[['Deal Name','name'],['Contact Name','contact'],['Company Name','company'],['Stage','stage'],['Amount','amount'],['Closing Date','date'],['Deal Owner','owner']],fields:[['Deal Name','name','required'],['Contact Name','contact'],['Company Name','company'],['Pipeline','pipeline','pipelines'],['Stage','stage','stages'],['Amount','amount','number'],['Closing Date','date','date'],['Description','description','textarea']]},
  activities:{label:'Activity',title:'All Activities',cols:[['Subject','name'],['Due Date','date'],['Status','status'],['Contact Name','contact'],['Owner','owner']],fields:[['Subject','name','required'],['Type','type',['Tasks','Events','Calls']],['Due Date','date','date'],['Status','status',['Not Started','In Progress','Completed','Deferred']],['Contact Name','contact'],['Description','description','textarea']]},
  users:{label:'User',title:'Active Users',cols:[['Full Name','name'],['Email','email'],['Role','role'],['Profile','profile'],['Status','status']],fields:[['Full Name','name','required'],['Email','email','email'],['Role','role'],['Profile','profile',['Super Admin','Administrator','Standard']],['Status','status',['Active','Inactive']]]},
};

const navigation = [['deals','Pipelines','pipeline'],['leads','Leads','leads'],['contacts','Contacts','contacts'],['companies','Companies','companies'],['products','Products','products'],['activities','Activities','activities'],['dashboards','Dashboards','dashboards']];
const settings = ['Users and Controls','Organization','Fields','Stages','Forms','Automation','Lead Scoring','AI','Data Administration','Toppings','Email','Messages','Phone','Social','Signals'];
const legacyStorageKey = 'bigin-workspace-v1';
const demoStorageKey = 'bigin-demo-workspace-v1';
const shared = document.body.dataset.mode === 'shared';
const demo = document.body.dataset.mode === 'demo';
const localStore = demo ? sessionStorage : localStorage;
const storageKey = demo ? demoStorageKey : legacyStorageKey;
const requestedScope = new URLSearchParams(location.search).get('workspace');
const cloud = {revision:null, committed:null, viewer:null, saving:false, loading:false};
const recordModules = ['leads','contacts','companies','products','deals','activities'];
const canAdmin = () => !shared || ['owner','personal'].includes(cloud.viewer?.role);
const browserSnapshot = (storage,key) => {
  try { return JSON.parse(storage.getItem(key)); } catch { return null; }
};
if (!shared) data = {...data,...browserSnapshot(localStore,storageKey)};
function normalizeData(){data.recordNotes=data.recordNotes&&typeof data.recordNotes==='object'?data.recordNotes:{};data.automations=Array.isArray(data.automations)?data.automations:[];data.scoring=Array.isArray(data.scoring)?data.scoring:[];data.users=(data.users??[]).map((u)=>({...u,status:u.status||'Active'}));for(const k of ['leads','contacts','companies','products','deals','activities','components','stages','pipelines'])if(!Array.isArray(data[k]))data[k]=[];for(const k of ['fields','views','notes','preferences'])if(!data[k]||typeof data[k]!=='object')data[k]={};if(!Array.isArray(data.dashboards)||!data.dashboards.length)data.dashboards=['Overview'];}normalizeData();
if (!shared) {
  if (!data.pipelines.length) {
    data.pipelines = ['Sales Pipeline'];
    data.preferences = {...data.preferences,[`pipelineStages:Sales Pipeline`]:[...zohoSalesStages]};
  }
  if (!data.users.length) data.users = [{id:'default-user',name:'Demo User',email:'',role:'CEO',profile:'Super Admin',status:'Active'}];
}
const activeUsers = () => data.users.filter((u)=>u.status!=='Inactive');
const defaultOwner = () => cloud.viewer?.name ?? activeUsers()[0]?.name ?? '';
const ui = {route:'',view:'',mode:'sheet',page:1,size:20,selected:new Set(),filterOpen:false,filter:'',fieldFilters:{},sort:'',descending:false,activity:'Calendar',calendarMode:'Month',date:new Date(),pipeline:data.pipelines[0],dashboard:data.dashboards[0],setting:settings[0],settingsTab:'Users',drawer:null,collapsed:false};
let toastTimer;
let fileModule;

function syncStatus(message,error=false) {
  const node=$('sync-status');
  node.hidden=false;
  node.textContent=message;
  node.classList.toggle('error',error);
}
function workspaceEndpoint() {
  const scope=cloud.viewer ? (cloud.viewer.role==='personal'?'personal':'team') : requestedScope;
  return ['team','personal'].includes(scope)?`/api/workspace?scope=${scope}`:'/api/workspace';
}
function workspaceStatus() {
  return cloud.viewer?.role==='personal'?'Personal workspace':'Shared workspace';
}
function acceptWorkspace(latest) {
  cloud.revision=latest.revision;
  if (latest.viewer) cloud.viewer=latest.viewer;
  data=structuredClone(latest.data);
  cloud.members=latest.members;
  data.users=latest.members ?? cloud.committed?.users ?? [];
  normalizeData();
  cloud.committed=structuredClone(data);
  if (!data.pipelines.includes(ui.pipeline)) ui.pipeline=data.pipelines[0];
  if (!data.dashboards.includes(ui.dashboard)) ui.dashboard='Overview';
}
async function refreshWorkspace() {
  if (!shared || cloud.loading || cloud.saving || ui.drawer || !$('popup').hidden || document.activeElement?.matches('input,textarea,select') || document.hidden) return;
  cloud.loading=true;
  const initial=cloud.revision;
  if (initial===null) syncStatus('Connecting…');
  try {
    const response=await fetch(workspaceEndpoint(),{cache:'no-store'});
    if (response.status===403 && workspaceEndpoint().endsWith('scope=team')) {
      location.replace('/?workspace=personal'+location.hash);
      return;
    }
    if (!response.ok) throw new Error(response.status===401?'Sign in to open the workspace.':'The shared workspace is temporarily unavailable.');
    const latest=await response.json();
    if (cloud.saving || cloud.revision!==initial || ui.drawer) return;
    if (latest.revision!==initial || JSON.stringify(latest.members)!==JSON.stringify(cloud.members) || JSON.stringify(latest.viewer)!==JSON.stringify(cloud.viewer)) {
      acceptWorkspace(latest);
      render();
    }
    syncStatus(workspaceStatus());
  } catch (error) {
    syncStatus('Connection unavailable',true);
    if (initial===null) $('main').innerHTML=`<div class="empty"><p>${escape(error.message)}</p>${action('refresh-workspace','Try again',{class:'primary'})} <a class="link-button" href="/signin-with-chatgpt" target="_top">Sign in</a></div>`;
  } finally { cloud.loading=false; }
}
async function save() {
  if (!shared) {
    localStore.setItem(storageKey,JSON.stringify(data));
    return true;
  }
  cloud.saving=true;
  const application=document.querySelector('.application');
  application.inert=$('drawer').inert=true;
  syncStatus('Saving…');
  try {
    const {users,...payload}=data;
    const response=await fetch(workspaceEndpoint(),{
      method:'PUT',headers:{'Content-Type':'application/json','X-CRM-Request':'workspace'},
      body:JSON.stringify({revision:cloud.revision,data:payload}),
    });
    const result=await response.json();
    if (response.status===409) {
      acceptWorkspace(result);
      if (ui.drawer) {
        $('drawer').querySelector('button[type=submit]').disabled=true;
        throw new Error('A teammate saved changes first. Copy any edits you need, then reopen the form.');
      }
    }
    if (!response.ok) throw new Error(result.error || 'Unable to save this change.');
    cloud.revision=result.revision;
    cloud.committed=structuredClone(data);
    syncStatus(workspaceStatus());
    return true;
  } catch (error) {
    data=structuredClone(cloud.committed);
    if (!data.pipelines.includes(ui.pipeline)) ui.pipeline=data.pipelines[0];
    if (!data.dashboards.includes(ui.dashboard)) ui.dashboard='Overview';
    const message=error instanceof TypeError?'Connection lost. Your change was not confirmed.':error.message;
    syncStatus('Save interrupted',true);
    if (ui.drawer) {
      const field=$('drawer').querySelector('.form-error');
      field.textContent=message;
      field.hidden=false;
    }
    render();
    notify(message);
    return false;
  } finally {
    cloud.saving=false;
    application.inert=$('drawer').inert=false;
  }
}
function name(module, record) { return forms[module].name?.(record) ?? record.name ?? ''; }
function avatar(initials='U') { return `<span class="avatar small">${escape(initials)}</span>`; }
function initials(value) { return value.split(/\s+/).slice(0,2).map((s)=>s[0]).join('').toUpperCase(); }
function money(value) { return new Intl.NumberFormat('en-IN',{style:'currency',currency:data.preferences.currency||'INR'}).format(Number(value)||0); }
function action(id,label,options={}) {
  const attrs = Object.entries(options.data ?? {}).map(([key,val])=>` data-${key}="${escape(val)}"`).join('');
  return `<button type="button" class="${options.class ?? ''}" data-action="${id}"${attrs}${options.title ? ` title="${escape(options.title)}" aria-label="${escape(options.title)}"` : ''}${options.disabled ? ' disabled' : ''}>${label}</button>`;
}
function notify(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').hidden = false;
  toastTimer = setTimeout(()=>$('toast').hidden=true,2800);
}
function route() {
  const requested = location.hash.split('/')[1];
  const target = [...navigation.map(([id])=>id),'settings'].includes(requested) ? requested : 'contacts';
  if (target !== ui.route) Object.assign(ui,{route:target,view:'',mode:target==='deals'?'board':'sheet',page:1,selected:new Set(),filterOpen:false,filter:'',fieldFilters:{},sort:'',descending:false});
  closePopup();
  if (shared && cloud.revision===null) {
    $('main').innerHTML='<div class="empty"><p>Connecting to the shared workspace…</p></div>';
    refreshWorkspace();
    return;
  }
  render();
}
function render() {
  updateNotificationBadge();
  $('profile').textContent = initials(cloud.viewer?.name ?? data.users[0]?.name ?? '') || 'U';
  $('rail').innerHTML = navigation.map(([id,label,img])=>`<a href="#/${id}" title="${label}" class="${ui.route===id?'active':''}">${icon(img)}${ui.collapsed?'':label}</a>`).join('') + `<span class="spacer"></span>${action('collapse',ui.collapsed?'»':'«',{title:'Collapse sidebar'})}${action('theme',icon('moon'),{title:'Toggle dark mode'})}`;
  $('rail').classList.toggle('collapsed',ui.collapsed);
  const module = ui.route;
  const renderers = {deals:renderPipeline,activities:renderActivities,dashboards:renderDashboard,settings:renderSettings};
  $('main').innerHTML = renderers[module]?.() ?? (module==='products' && !data.products.length ? emptyProducts() : renderModule(module));
  document.title = module==='dashboards' ? ui.dashboard : module==='settings' ? (ui.setting===settings[0]?'Active Users':ui.setting) : module==='activities' ? ui.activity : module==='products'&&!data.products.length ? 'Products' : forms[module].title;
}
const isCourseInquiry = () => data.preferences.leadLayout==='course-inquiry';
const fieldType = (custom) => custom.type==='picklist'?['',...custom.options]:custom.type;
const customFields = (module) => (data.fields[module]??[]).map((custom)=>[custom.label,custom.key,fieldType(custom)]);
const courseFields = () => customFields('leads').filter(([label])=>courseInquiryFields.some((field)=>field.label.toLowerCase()===label.toLowerCase()));
function cols(module) {
  const columns=[...forms[module].cols,...customFields(module).map(([label,key])=>[label,key])];
  if (module!=='leads'||!isCourseInquiry()) return columns;
  const visible=['Lead Name','Phone','Course Opted','Disposition'];
  const preferred=visible.map((label)=>columns.find(([name])=>name.toLowerCase()===label.toLowerCase())).filter(Boolean);
  return [...preferred,...columns.filter((column)=>!preferred.includes(column))];
}
function pipelineStageKey(pipeline) { return `pipelineStages:${pipeline}`; }
function stagesFor(pipeline=ui.pipeline) { return data.preferences[pipelineStageKey(pipeline)]??data.stages; }
function records(module) {
  let result = [...data[module]];
  if (module==='deals') result = result.filter((r)=>r.pipeline===ui.pipeline);
  if (module==='activities' && ui.activity!=='Calendar') result = result.filter((r)=>r.type===ui.activity);
  const view = ui.view;
  const match = (r)=>data.deals.some((d)=>d.contact===name('contacts',r)&&!d.stage.startsWith('Closed'));
  if (view==='Contacts With Open Pipelines') result=result.filter(match);
  if (view==='Without Pipelines') result=result.filter((r)=>!data.deals.some((d)=>d.contact===name('contacts',r)));
  if (view==='Untouched') result=result.filter((r)=>!data.activities.some((a)=>a.contact===name('contacts',r)));
  if (module==='leads'&&view==='Open Leads') result=result.filter((r)=>!isConverted(r));
  if (module==='leads'&&view==='Converted Leads') result=result.filter(isConverted);
  if (view==='Active Products') result=result.filter((r)=>r.status!=='Inactive');
  if (view==='Inactive Products') result=result.filter((r)=>r.status==='Inactive');
  const custom = (data.views[module]??[]).find((item)=>item.name===view);
  const query = (ui.filter || custom?.query || '').trim().toLowerCase();
  if (query) result=result.filter((r)=>Object.values(r).some((v)=>String(v).toLowerCase().includes(query)));
  {
    const criteria=Object.entries(ui.fieldFilters);
    const picklists=new Set(filterFields(module).filter(([, ,type])=>Array.isArray(type)||type==='stages').map(([,key])=>key));
    if (criteria.length) result=result.filter((record)=>criteria.every(([key,value])=>{
      const cell=String(record[key]??'').toLowerCase();
      return picklists.has(key)?cell===value.toLowerCase():cell.includes(value.toLowerCase());
    }));
  }
  if (ui.sort) {
    const nameKey=cols(module)[0]?.[1];
    const sortValue=(r)=>ui.sort===nameKey?name(module,r):r[ui.sort];
    result.sort((a,b)=>String(sortValue(a)??'').localeCompare(String(sortValue(b)??''),undefined,{numeric:true,sensitivity:'base'})*(ui.descending?-1:1));
  }
  return result;
}
function filterFields(module) {
  if (!forms[module]) return [];
  if (module==='leads'&&isCourseInquiry()) return [...courseFields(),['City','city']];
  const base=module==='activities'?forms[module].fields:forms[module].fields;
  return [...base,...customFields(module)].filter(([, ,type])=>type!=='textarea'&&type!=='pipelines'&&type!=='date'&&type!=='required-date'&&type!=='time');
}
function filters() {
  const leadFields=filterFields(ui.route).map(([label,key,type])=>leadFilter(label,key,type==='stages'?stagesFor():type)).join('');
  return `<form class="edge-panel filters" data-form="filters"><h3>Filter ${escape(navigation.find(([id])=>id===ui.route)?.[1]??'Records')}</h3><label>Search fields<input name="query" value="${escape(ui.filter)}" placeholder="Search"></label>${leadFields}<button class="primary" type="submit">Apply Filter</button>${action('clear-filter','Clear')}</form>`;
}
function leadFilter(label,key,type) {
  const current=ui.fieldFilters[key]??'';
  const control=Array.isArray(type)
    ? `<select name="field-${escape(key)}"><option value="">Any</option>${type.filter(Boolean).map((option)=>`<option value="${escape(option)}" ${option===current?'selected':''}>${escape(option)}</option>`).join('')}</select>`
    : `<input name="field-${escape(key)}" value="${escape(current)}">`;
  return `<label>${escape(label)}${control}</label>`;
}
function modes(module) {
  return `<div class="modes">${(module==='deals'?[['board','pipeline','Kanban View']]:[]).concat([['list','list','List View'],['sheet','sheet','Sheet View']]).map(([mode,img,label])=>action('mode',icon(img),{class:`mode ${ui.mode===mode?'active':''}`,data:{mode},title:label})).join('')}</div>`;
}
function addButton(module,label=forms[module].label) {
  return `<div class="split">${action('create',icon('plus')+escape(label),{class:'primary',data:{module}})}${action('create-options',icon('down'),{class:'primary',data:{module},title:`${label} options`})}</div>`;
}
function toolbar(module) {
  const title = ui.view || (module==='activities'?`All ${ui.activity}`:forms[module].title);
  return `<div class="toolbar ${module==='deals'?'pipeline-toolbar':''}">${action('filters',icon('filter'),{class:'circle',title:`Filter ${forms[module].title?.replace(/^All /,'')??forms[module].label+'s'}`})}${action('views',escape(title)+icon('down'),{class:'round',data:{module},title:title})}${ui.selected.size ? `${action('bulk','More '+icon('down'),{class:'round',data:{module}})}<span>${ui.selected.size} selected</span>` : ''}<span class="spacer"></span>${module==='deals'?`${action('sort-menu','Sort By &nbsp; '+escape(ui.sort?cols(module).find(([,key])=>key===ui.sort)?.[0]??'Created Time':'Created Time')+icon('down'),{class:'round',data:{module}})}`:''}${modes(module)}${addButton(module,module==='activities'?({Tasks:'Task',Events:'Event',Calls:'Call'}[ui.activity]??'Activity'):forms[module].label)}${action('more',icon('more'),{class:'circle',title:'More actions',data:{module}})}</div>`;
}
function cell(module, record, key, index) {
  const value = record[key]??'';
  if (index===0) {
    const open=action('detail',escape(name(module,record)),{class:'record',data:{module,id:record.id}});
    return module==='leads'?`<div class="lead-cell">${open}${leadEditButton(record,'lead-edit')}</div>`:open;
  }
  if (key==='owner'&&value) return avatar(initials(value))+escape(value);
  if (key==='email'&&value) return `<a href="mailto:${escape(value)}">${escape(value)}</a>`;
  if (key==='company'&&value) {
    const company = data.companies.find((c)=>record.companyId?c.id===record.companyId:c.name===value);
    if (company) return action('detail',escape(value),{class:'record',data:{module:'companies',id:company.id}});
  }
  return key==='amount'&&value?money(value):escape(value);
}
function grid(module, rows) {
  const columns = cols(module);
  const paged = rows.slice((ui.page-1)*ui.size,ui.page*ui.size);
  const isSettings = module==='users';
  return `<div class="grid-scroll"><table class="grid ${ui.mode==='list'?'list':''}"><thead><tr>${isSettings?'':`<th class="check"><input type="checkbox" id="choose-all" aria-label="Select all records" ${paged.length&&paged.every((r)=>ui.selected.has(r.id))?'checked':''}></th>`}${columns.map(([label,key])=>`<th>${action('sort',escape(label)+(ui.sort===key?(ui.descending?' ↓':' ↑'):''),{data:{key}})}</th>`).join('')}${isSettings?'':`<th class="field">${canAdmin()?action('field',icon('plus')+' Create Field',{class:'link-button',data:{module}}):''}</th>`}</tr></thead><tbody>${paged.map((r)=>`<tr>${isSettings?'':`<td class="check"><input type="checkbox" aria-label="Select ${escape(name(module,r))}" data-select="${escape(r.id)}" ${ui.selected.has(r.id)?'checked':''}></td>`}${columns.map(([,key,i],index)=>`<td>${cell(module,r,key,index)}</td>`).join('')}${isSettings?'':'<td class="field"></td>'}</tr>`).join('')}${paged.length?'':`<tr><td colspan="${columns.length+2}">No records found</td></tr>`}</tbody></table></div>`;
}
function summary(module, rows) {
  const count = rows.length, start=count?(ui.page-1)*ui.size+1:0, end=Math.min(ui.page*ui.size,count);
  let metrics = `<span>Total ${module==='activities'?ui.activity:navigation.find(([id])=>id===module)?.[1]}<b>${count}</b></span>`;
  if (module==='leads') metrics += `<span>Converted<b>${rows.filter(isConverted).length}</b></span>`;
  if (module==='contacts') metrics += `<span>Contacts With Open Pipelines<b>${rows.filter((r)=>data.deals.some((d)=>d.contact===name(module,r)&&!d.stage.startsWith('Closed'))).length}</b></span><span>Without Pipelines<b>${rows.filter((r)=>!data.deals.some((d)=>d.contact===name(module,r))).length}</b></span><span>Untouched<b>${rows.filter((r)=>!data.activities.some((a)=>a.contact===name(module,r))).length}</b></span>`;
  return `<div class="summary">${metrics}<span class="spacer"></span><label>Records per page &nbsp; <select id="page-size">${[10,20,50,100].map((size)=>`<option ${ui.size===size?'selected':''}>${size}</option>`).join('')}</select></label>${action('page',icon('left'),{data:{delta:-1},disabled:ui.page<2,title:'Previous page'})}<span>${start} to ${end}</span>${action('page',icon('right'),{data:{delta:1},disabled:end>=count,title:'Next page'})}</div>`;
}
function table(module) {
  const rows=records(module);
  ui.page = Math.max(1,Math.min(ui.page,Math.ceil(rows.length/ui.size)));
  return grid(module,rows)+summary(module,rows);
}
function renderModule(module) {return `<div class="module-body">${ui.filterOpen?filters():''}<section class="module-main">${toolbar(module)}${table(module)}</section></div>`;}
function pipelineAside() {
  return `<aside class="edge-panel"><h3>Team Pipelines ${canAdmin()?action('new-pipeline',icon('plus'),{class:'mini',title:'Add pipeline'}):''}</h3>${data.pipelines.map((label)=>action('pipeline',icon('pipeline')+' &nbsp;'+escape(label),{class:ui.pipeline===label?'active':'',data:{value:label}})).join('')}${canAdmin()?`<h4>Clone from a Template</h4>${action('templates',icon('right')+' For Teams',{data:{value:'For Teams'}})}${action('templates',icon('right')+' For Industries',{data:{value:'For Industries'}})}`:''}</aside>`;
}
function renderPipeline() {
  if (!ui.pipeline) {
    return `<div class="pipeline-layout">${pipelineAside()}<section class="module-main"><div class="empty"><h2>No pipelines yet</h2><p>${canAdmin()?'Create a pipeline to organize your deals.':'The workspace owner can create your first pipeline.'}</p>${canAdmin()?action('new-pipeline',icon('plus')+' Create Pipeline',{class:'primary'}):''}</div></section></div>`;
  }
  return `<div class="pipeline-layout">${pipelineAside()}${ui.filterOpen?filters():''}<section class="module-main">${toolbar('deals')}${ui.mode==='board'?board():table('deals')}<div class="pipeline-footer"><span>${escape(ui.pipeline)} Standard</span>${canAdmin()?action('new-pipeline',icon('plus'),{title:'Add pipeline'}):''}</div></section></div>`;
}
function board() {
  const rows = records('deals');
  return `<div class="board">${stagesFor().map((stage)=>{
    const matching=rows.filter((r)=>r.stage===stage);
    return `<section class="stage" data-stage="${escape(stage)}"><header class="stage-title"><strong>${escape(stage)}</strong><span>${money(matching.reduce((sum,r)=>sum+Number(r.amount||0),0))} · ${matching.length} Deal</span></header>${matching.map((r)=>`<article class="stage-card" draggable="true" data-deal="${escape(r.id)}">${action('detail',escape(r.name),{data:{module:'deals',id:r.id}})}<span>${escape(r.contact)}</span><span>${money(r.amount)} &nbsp; · &nbsp; ${escape(r.date)}</span></article>`).join('')}${canAdmin()?action('stage-note',escape(data.notes[stage]??'Add a Description for this stage'),{class:'stage-note',data:{stage}}):data.notes[stage]?`<p class="stage-note">${escape(data.notes[stage])}</p>`:''}</section>`;
  }).join('')}</div>`;
}
function emptyProducts() {
  return `<section class="empty"><svg class="box-illustration" viewBox="0 0 230 155" aria-hidden="true"><ellipse cx="115" cy="89" rx="102" ry="69" fill="#f3faf6"/><g stroke="#252e35" stroke-width="2" stroke-linejoin="round"><path d="M1 145h228M74 95l18 13h61l17-13h-52l-14 9-12-9zM91 108v36h55v-36m1 0h13v36h-13" fill="#9edaf7"/><path d="M86 58h14v14H86z" fill="#bddfa9"/><path d="m125 35-9 13h17z" fill="#bfe8fc"/><circle cx="133" cy="75" r="8" fill="#ffe196"/><path d="m107 82 9 8-9 8-9-8z" fill="#f4b7b8"/></g></svg><p>Track what you sell. Add Products here to easily associate them with your deals and pipelines.</p>${action('create','Add Product',{class:'primary',data:{module:'products'}})}<span>OR</span>${action('import','Import From a File',{class:'outline',data:{module:'products'}})}</section>`;
}
function renderActivities() {
  const tabs=['Calendar','Tasks','Events','Calls'];
  return `<div class="tabs">${tabs.map((label)=>action('activity',(label==='Calendar'?icon('activities')+' ':'')+label,{class:ui.activity===label?'active':'',data:{value:label}})).join('')}</div>${ui.activity==='Calendar'?calendar():renderModule('activities')}`;
}
function calendar() {
  const selected = ui.date;
  const today = iso(new Date());
  const day = new Date(selected);
  const month = ui.calendarMode==='Month';
  const count = month?42:ui.calendarMode==='Week'?7:1;
  if (month) day.setDate(1);
  if (count!==1) day.setDate(day.getDate()-((day.getDay()+6)%7));
  const labels = count===1?[day.toLocaleDateString('en',{weekday:'long'})]:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const dates = Array.from({length:count},(_,i)=>{const d=new Date(day);d.setDate(d.getDate()+i);return d;});
  return `<div class="toolbar calendar-toolbar">${action('today','Today',{class:'outline'})}${action('calendar-shift',icon('left'),{data:{delta:-1},title:'Previous'})}${action('calendar-shift',icon('right'),{data:{delta:1},title:'Next'})}<strong>${selected.toLocaleDateString('en',{month:'long',year:'numeric',...(count===1?{day:'numeric'}:{})})}</strong><span class="spacer"></span>${!shared?action('booking','Booking Pages',{class:'round'}):''}<div class="tab-buttons">${['Month','Week','Day'].map((label)=>action('calendar-mode',label,{class:ui.calendarMode===label?'active':'',data:{value:label}})).join('')}</div></div><div class="calendar" style="grid-template-columns:repeat(${labels.length},minmax(45px,1fr))">${labels.map((l)=>`<div class="cal-head">${l}</div>`).join('')}${dates.map((d)=>`<div class="cal-day ${d.getMonth()!==selected.getMonth()?'outside':''}">${action('calendar-create',String(d.getDate()),{class:iso(d)===today?'today':'',data:{date:iso(d)},title:d.toLocaleDateString()})}${data.activities.filter((r)=>r.date===iso(d)).map((r)=>action('detail',escape(r.name),{class:'event',data:{module:'activities',id:r.id}})).join('')}</div>`).join('')}</div>`;
}
function renderDashboard() {
  const closed = (stages)=>data.deals.filter((r)=>stages.includes(r.stage)).length;
  const activity = (type)=>data.activities.filter((r)=>r.type===type&&r.status==='Completed').length;
  const totals = new Map();
  for (const deal of data.deals) {
    if (deal.company) totals.set(deal.company,(totals.get(deal.company)??0)+1);
  }
  const top = [...totals].sort((a,b)=>b[1]-a[1]).slice(0,5);
  const custom = data.components.filter((c)=>c.dashboard===ui.dashboard).map((c)=>[c.name,data[c.module]?.length??0]);
  const cards = ui.dashboard==='Overview' ? [
    ['Total Contacts',data.contacts.length], ['Deals Won',closed(['Closed Won'])], ['Deals Lost',closed(['Closed Lost','Closed Lost to Competition'])],
    ['Top 5 Companies by Deal Count',top,'tall'], ['Tasks Closed',activity('Tasks')],
    ['Events Completed',activity('Events')], ['Calls Completed',activity('Calls')],
    ['Open Pipeline Value',money(data.deals.filter((d)=>!String(d.stage??'').startsWith('Closed')).reduce((t,d)=>t+Number(d.amount||0),0))],
    ['Won Revenue',money(data.deals.filter((d)=>d.stage==='Closed Won').reduce((t,d)=>t+Number(d.amount||0),0))],
    ['Win Rate',(()=>{const won=closed(['Closed Won']),lost=closed(['Closed Lost','Closed Lost to Competition']);return won+lost?`${Math.round(100*won/(won+lost))}%`:'—';})()],
    ['Leads by Source',countBy(data.leads,'source','Not set'),'tall'],
    ['Leads by Status',countBy(data.leads,'status','Not set'),'tall'],
    ['Open Activities This Week',data.activities.filter((a)=>a.date&&a.date>=today()&&a.date<=plusDays(7)&&!['Completed','Deferred'].includes(a.status)).length],
    ...custom,
  ] : custom;
  const workspaceStages = new Set(data.pipelines.flatMap(stagesFor));
  const open = [...workspaceStages].filter((stage)=>!stage.startsWith('Closed')).map((stage)=>[stage,data.deals.filter((r)=>r.stage===stage).length]);
  const max = Math.max(1,...open.map(([,count])=>count));
  return `<div class="toolbar">${action('dashboards',escape(ui.dashboard)+icon('down'),{class:'round'})}<span class="spacer"></span>${action('refresh','⟳',{class:'mode',title:'Refresh'})}${action('component',icon('plus')+' Component',{class:'primary'})}${action('dashboard-more',icon('more'),{class:'circle',title:'Dashboard actions'})}</div><div class="dashboard">${cards.map(([label,count,cls])=>`<article class="card ${cls??''}"><h3>${escape(label)}</h3>${Array.isArray(count)?count.map(([company,deals])=>`<p>${escape(company)} · ${deals}</p>`).join('')||'<span class="no-data">No data available</span>':`<span class="metric">${count}</span>`}</article>`).join('')}${ui.dashboard==='Overview'?`<article class="card wide"><h3>Open Deals by Stage</h3>${open.filter(([,n])=>n).map(([label,count])=>`<div class="chart-row"><span>${escape(label)}</span><div class="bar" style="width:${100*count/max}%"></div><span>${count}</span></div>`).join('')||'<p>No open deals</p>'}</article>`:''}</div>`;
}
function countBy(list,key,fallback) {
  const counts=new Map();
  for (const r of list) { const k=r[key]||fallback; counts.set(k,(counts.get(k)??0)+1); }
  return [...counts].sort((a,b)=>b[1]-a[1]);
}
function renderSettings() {
  const section = ui.setting;
  const visibleSettings = canAdmin()?settings:[settings[0]];
  const nav = visibleSettings.map((label,index)=>`${label==='Email'?'<h4>Channels</h4>':''}${action('setting',escape(label),{class:section===label?'active':'',data:{value:label}})}`).join('');
  let content;
  if (section===settings[0] && shared) {
    const personal=cloud.viewer?.role==='personal';
    content = `<div class="toolbar"><strong>${personal?'Personal workspace':'Workspace members'}</strong><span class="spacer"></span>${personal?'':'<input class="search-small" id="user-search" placeholder="Search" aria-label="Search users">'}${cloud.viewer?.role==='owner'?action('team-access','Manage Team Access',{class:'primary'}):''}</div><div class="settings-content"><p>${personal?'Records in this workspace belong to your sign-in account.':'Approved teammates appear here after they sign in. Members can add and edit records. The owner also manages pipeline settings and record deletion.'}</p></div><div class="module-main" id="user-grid">${grid('users',data.users)}</div>`;
  } else if (section===settings[0]) {
    const tabs = ['Users','Profiles','Roles','Compliance'];
    content = `<div class="tabs settings-tabs">${tabs.map((label)=>action('settings-tab',label,{class:ui.settingsTab===label?'active':'',data:{value:label}})).join('')}</div>${ui.settingsTab==='Users'?`<div class="toolbar"><span class="round">Active &nbsp; ${data.users.length}</span><span class="spacer"></span><input class="search-small" id="user-search" placeholder="Search" aria-label="Search users">${action('create',icon('plus')+' New User',{class:'primary',data:{module:'users'}})}</div><div class="module-main" id="user-grid">${grid('users',data.users)}</div>`:`<section class="settings-content"><h3>${escape(ui.settingsTab)}</h3>${ui.settingsTab==='Profiles'?'<p>Super Admin</p><p>Administrator</p><p>Standard</p>':ui.settingsTab==='Roles'?'<p>Level 1</p>':'<p>Manage your workspace compliance preferences.</p>'}</section>`}`;
  } else if(section==='Fields'||section==='Stages'||section==='Data Administration') {
    const inner=section==='Stages'?stageSettings():section==='Fields'?recordModules.map(fieldSettings).join(''):recordModules.map((k)=>`<p>${escape(forms[k].title)} &nbsp; ${action('import','Import CSV',{class:'outline',data:{module:k}})} ${action('export','Export CSV',{class:'outline',data:{module:k}})}</p>`).join('');
    const migration=section==='Data Administration'&&shared&&localRecords().length?action('import-local','Import records from this browser',{class:'outline'}):'';
    content=`<section class="settings-content"><h3>${escape(section)}</h3>${migration}${inner}</section>`;
  } else if (section==='Organization') {
    content=`<section class="settings-content"><h3>Organization</h3><form class="settings-form" data-form="organization">${field(['Organization Name','organization'],data.preferences)}${field(['Currency','currency',['INR','USD','EUR','GBP']],{currency:'INR',...data.preferences})}<button class="primary">Save</button></form></section>`;
  } else if (section==='Automation') {
    content=automationSettings();
  } else if (section==='Lead Scoring') {
    content=scoringSettings();
  } else if (shared) {
    content=`<section class="settings-content"><h3>${escape(section)}</h3><p>This feature requires a separate integration.</p></section>`;
  } else {
    const stored=data.preferences[section]??[];
    content=`<section class="settings-content"><h3>${escape(section)}</h3>${stored.map((item)=>`<p>${escape(item)}</p>`).join('')}${action('setting-item','Add '+escape(section==='Automation'?'Workflow':section==='Forms'?'Form':'Configuration'),{class:'primary',data:{section}})}</section>`;
  }
  return `<div class="settings-layout"><aside class="edge-panel"><h3>Settings</h3>${nav}</aside><section class="module-main">${content}</section></div>`;
}
function fieldSettings(module) {
  const picklists=(data.fields[module]??[]).filter((custom)=>custom.type==='picklist');
  return `<h4>${escape(forms[module].title)}</h4><p>${cols(module).map(([label])=>escape(label)).join(' · ')}</p>${action('field','Create Field',{class:'outline',data:{module}})}
    ${picklists.map((custom)=>`<p>${escape(custom.label)} · ${action('edit-options','Edit choices',{class:'link-button',data:{module,key:custom.key}})}</p>`).join('')}`;
}

function field([label,key,type],record={}) {
  const value=record[key]??'';
  const required=type==='required'||type==='required-date';
  const options=Array.isArray(type)?type:type==='stages'?stagesFor(record.pipeline):type==='pipelines'?data.pipelines:null;
  const hint=key==='description'?' placeholder="Add a description"':'';
  const catalogs={company:'companies',contact:'contacts',parentCompany:'companies',relatedContact:'contacts'};
  const catalog=catalogs[key];
  const choices=(Array.isArray(type)||type==='stages')&&value&&!options.includes(value)?[value,...options]:options;
  const inputType=type==='required-date'?'date':type==='required'?'text':type??'text';
  const input=choices?`<select name="${escape(key)}">${choices.map((opt)=>`<option value="${escape(opt)}" ${value===opt?'selected':''}>${escape(opt||'— None —')}</option>`).join('')}</select>`:type==='textarea'?`<textarea name="${escape(key)}"${hint}>${escape(value)}</textarea>`:`<input class="${required?'required':''}" name="${escape(key)}" type="${inputType}" value="${escape(value)}"${required?' required':''}${type==='number'?' step="any"':''}${type==='number'&&nonNegativeFields.some(([k])=>k===key)?' min="0"':''}${catalog?` list="options-${catalog}"`:''}>${catalog?`<datalist id="options-${catalog}">${data[catalog].map((r)=>`<option value="${escape(name(catalog,r))}">`).join('')}</datalist>`:''}`;
  return `<label class="form-row"><span>${escape(label)}</span>${input}</label>`;
}
function stageSettings() {
  if (!ui.pipeline) return '<p>Create a pipeline before adding stages.</p>';
  return `${field(['Pipeline','pipeline','pipelines'],{pipeline:ui.pipeline})}${stagesFor().map((stage)=>`<p>${escape(stage)}</p>`).join('')}${action('new-stage','Add Stage',{class:'primary'})}`;
}
function drawer(title,html,footer,onSubmit) {
  ui.drawer={onSubmit,focus:document.activeElement};
  $('drawer').innerHTML=`<h2 id="drawer-title">${escape(title)}</h2><form data-form="drawer"><div class="drawer-body"><p class="form-error" role="alert" hidden></p>${html}</div><div class="drawer-footer">${footer}</div></form>`;
  $('drawer').setAttribute('aria-labelledby','drawer-title');
  $('overlay').hidden=$('drawer').hidden=false;
  requestAnimationFrame(()=>$('drawer').querySelector('input[required], input, select, textarea, button')?.focus());
}
function closeDrawer() {
  $('overlay').hidden=$('drawer').hidden=true;
  ui.drawer?.focus?.focus();
  ui.drawer=null;
}
function drawerButtons(extra='') {return `${extra}<span class="spacer"></span>${action('close-drawer','Cancel',{class:'secondary'})}<button type="submit" class="primary">Save</button>`;}
function editRecord(module,id,extra={}) {
  if (shared && module==='users') return;
  if (module==='deals' && !data.pipelines.length) {
    if (!canAdmin()) {notify('The workspace owner needs to create a pipeline first.');return;}
    createPipeline(()=>editRecord(module,id,extra));
    return;
  }
  const existing=data[module].find((r)=>r.id===id);
  if (id&&!existing) return;
  if (module==='leads'&&existing&&isConverted(existing)) return;
  const config=forms[module];
  const status={leads:'',products:'Active',activities:'Not Started',users:'Active'}[module];
  const defaults={owner:defaultOwner(),pipeline:ui.pipeline,stage:stagesFor()[0],type:ui.activity==='Calendar'?'Tasks':ui.activity,...(status!==undefined?{status}:{}),...extra,...existing};
  const activityLabel={Tasks:'Task',Events:'Event',Calls:'Call'}[defaults.type];
  const label=module==='activities'?activityLabel??config.label:config.label;
  const extras=customFields(module);
  const activityFields=module==='activities'?[...config.fields,...(activityTypeFields[defaults.type]??[]),...activityReminderFields]:config.fields;
  const standard=module==='activities'&&defaults.leadId?activityFields.map((entry)=>{
    if (entry[1]==='date') return ['Due Date','date','required-date'];
    if (entry[1]==='type') return ['Type','type',['Tasks']];
    return entry;
  }):activityFields;
  const course=module==='leads'&&isCourseInquiry()?courseFields():[];
  const visibleFields=course.length?[...standard.slice(0,7),...course,...standard.slice(7),...extras.filter((entry)=>!course.some(([,key])=>key===entry[1]))]:[...standard,...extras];
  const address=['leads','contacts','companies'].includes(module)?`<details ${existing?.street?'open':''}><summary>Address Information</summary>${addressFields.map((f)=>field(f,defaults)).join('')}</details>`:'';
  drawer(`${existing?'Edit':'Create'} ${label}`,`<div class="drawer-heading"><h3>${label} Information</h3>${module==='users'?'':`<label>Owner<select class="round" name="owner">${[...new Set(['',defaults.owner,...activeUsers().map((u)=>u.name)])].map((u)=>`<option value="${escape(u)}" ${u===defaults.owner?'selected':''}>${escape(u||'Unassigned')}</option>`).join('')}</select></label>`}</div>${visibleFields.map((f)=>field(f,defaults)).join('')}${address}`,drawerButtons(module==='contacts'&&canAdmin()?action('field','Customize Fields',{class:'link-button',data:{module}}):''),(values)=>{
    const updated={...defaults,...values,id:id??crypto.randomUUID()};
    if (!updated.createdAt) updated.createdAt=new Date().toISOString();
    if (module==='activities'&&updated.startTime&&updated.endTime&&updated.endTime<=updated.startTime) {
      notify('End time must be after start time.');
      return;
    }
    if (module==='activities'&&updated.reminder&&!updated.date) {
      notify('Set a due date for this reminder.');
      return;
    }
    if (!name(module,updated).trim() || (module==='leads'&&!updated.company)) {
      notify(module==='leads'?'Enter a last name and company.':'Enter a name.');
      return;
    }
    const negative=nonNegativeFields.find(([key])=>updated[key]!==undefined&&updated[key]!==''&&Number(updated[key])<0);
    if (negative) {
      notify(`${negative[1]} cannot be negative.`);
      return;
    }
    const email=String(updated.email??'').trim().toLowerCase();
    if (email&&['contacts','leads'].includes(module)) {
      const duplicate=data[module].find((r)=>r.id!==updated.id&&String(r.email??'').trim().toLowerCase()===email);
      if (duplicate) {
        notify(`A ${label.toLowerCase()} with this email already exists: ${name(module,duplicate)}.`);
        return;
      }
    }
    const unchangedStage=existing?.pipeline===values.pipeline&&existing?.stage===values.stage;
    if (module==='deals'&&(!data.pipelines.includes(values.pipeline)||(!unchangedStage&&!stagesFor(values.pipeline).includes(values.stage)))) {
      notify('Select an existing pipeline and stage for the deal.');
      return;
    }
    const relations={contacts:[['company','companies']],deals:[['company','companies'],['contact','contacts']],activities:[['contact','contacts']]};
    for (const [key,target] of relations[module]??[]) {
      if (values[key]===existing?.[key] && existing?.[key+'Id']) continue;
      const matches=data[target].filter((record)=>name(target,record)===values[key]);
      updated[key+'Id']=matches.length===1?matches[0].id:'';
    }
    if (existing) {
      const before=name(module,existing), after=name(module,updated);
      if (before!==after&&(module==='contacts'||module==='companies')) {
        const key=module==='contacts'?'contact':'company';
        const idKey=key+'Id';
        for(const group of module==='contacts'?['deals','activities']:['contacts','deals']) {
          data[group]=data[group].map((r)=>(r[idKey]?r[idKey]===id:r[key]===before)?{...r,[key]:after}:r);
        }
      }
      data[module]=data[module].map((r)=>r.id===id?updated:r);
    } else data[module].push(updated);
    applyScoring(module,updated);
    const automatedTasks=automationModules[module]?runAutomations(module,updated,!existing):[];
    if (scoredModules.includes(module)) data[module]=data[module].map((r)=>r.id===updated.id?updated:r);
    if (automatedTasks.length) {
      if (existing) data[module]=data[module].map((r)=>r.id===id?updated:r);
      data.activities.push(...automatedTasks);
    }
    finish(`${label} ${existing?'updated':'created'}${automatedTasks.length?` · ${automatedTasks.length} task${automatedTasks.length===1?'':'s'} created by automation`:''}`);
  });
}
function isConverted(lead) { return Boolean(lead.convertedAt); }

function leadEditButton(lead, style) {
  const label=(text)=>icon('pencil')+(style==='lead-edit'?'':escape(text));
  if (!isConverted(lead)) {
    return action('edit',label('Edit'),{class:style,title:`Edit lead ${name('leads',lead)}`,data:{module:'leads',id:lead.id}});
  }
  const contact=data.contacts.find((record)=>record.id===lead.convertedContactId);
  return contact?action('edit',label('Edit Contact'),{class:style,title:`Edit contact ${name('contacts',contact)}`,data:{module:'contacts',id:contact.id}}):'';
}

const automationModules = {leads:'Leads',contacts:'Contacts',deals:'Deals'};
const today = () => new Date().toISOString().slice(0,10);
const plusDays = (n) => { const d=new Date(); d.setDate(d.getDate()+Number(n||0)); return d.toISOString().slice(0,10); };
const scoredModules = ['leads','contacts'];
function gradeFor(score) { return score>=70?'Hot':score>=40?'Warm':'Cold'; }
function applyScoring(module, record) {
  if (!scoredModules.includes(module)) return record;
  let score=0, persona='';
  for (const rule of data.scoring) {
    if (rule.module!==module) continue;
    const value=String(record[rule.field]??'').trim().toLowerCase();
    const target=String(rule.value??'').trim().toLowerCase();
    const hit=rule.operator==='contains'?(target&&value.includes(target)):rule.operator==='filled'?value!=='':value===target;
    if (!hit) continue;
    score+=Number(rule.points)||0;
    if (rule.persona&&!persona) persona=rule.persona;
  }
  score=Math.max(0,Math.min(100,score));
  record.score=data.scoring.some((r)=>r.module===module)?String(score):'';
  record.grade=record.score===''?'':gradeFor(score);
  record.persona=persona||(record.grade?`${record.grade} ${forms[module].label.toLowerCase()}`:'');
  return record;
}
function rescoreAll() { for (const module of scoredModules) data[module]=data[module].map((r)=>applyScoring(module,{...r})); }
function scoringSettings() {
  const fieldsFor=(module)=>forms[module].fields.filter(([, ,type])=>type!=='textarea');
  const label=(r)=>escape(fieldsFor(r.module).find(([,k])=>k===r.field)?.[0]??r.field);
  const op={equals:'is',contains:'contains',filled:'is filled in'};
  const rows=data.scoring.map((r)=>`<div class="record-note" style="border:1px solid var(--edge);border-radius:8px;padding:10px 12px;margin:8px 0"><p style="margin:0 0 6px"><strong>${escape(forms[r.module].title.replace(/^All /,''))}</strong>: if ${label(r)} ${op[r.operator]??'is'}${r.operator==='filled'?'':` "${escape(r.value)}"`} → <strong>${Number(r.points)>=0?'+':''}${Number(r.points)||0} points</strong>${r.persona?` · persona <strong>${escape(r.persona)}</strong>`:''}</p>${action('delete-scoring','Delete',{class:'secondary',data:{id:r.id}})}</div>`).join('');
  return `<section class="settings-content"><h3>Lead Scoring &amp; Personas</h3><p>Each matching rule adds (or subtracts) points. Scores run 0–100: <strong>Hot</strong> 70+, <strong>Warm</strong> 40–69, <strong>Cold</strong> below 40. The first matching rule with a persona sets the persona label. Score, grade and persona update whenever a record is saved.</p>${rows||'<p><em>No scoring rules yet.</em></p>'}${action('new-scoring','New Scoring Rule',{class:'primary'})} ${data.scoring.length?action('rescore-all','Re-score all records',{class:'outline'}):''}</section>`;
}
function newScoring(module='leads') {
  const fields=forms[module].fields.filter(([, ,type])=>type!=='textarea');
  drawer('New Scoring Rule',`<label class="form-row"><span>Module</span><select name="scoreModule" data-scoring-module><option value="leads" ${module==='leads'?'selected':''}>Leads</option><option value="contacts" ${module==='contacts'?'selected':''}>Contacts</option></select></label>
<label class="form-row"><span>Field</span><select name="scoreField">${fields.map(([l,k])=>`<option value="${escape(k)}">${escape(l)}</option>`).join('')}</select></label>
<label class="form-row"><span>Condition</span><select name="scoreOperator"><option value="equals">is exactly</option><option value="contains">contains</option><option value="filled">is filled in</option></select></label>
<label class="form-row"><span>Value</span><input name="scoreValue" placeholder="e.g. Trade Show"></label>
<label class="form-row"><span>Points</span><input name="scorePoints" type="number" min="-100" max="100" value="10" required></label>
<label class="form-row"><span>Persona (optional)</span><input name="scorePersona" placeholder="e.g. Parent of student"></label>`,drawerButtons(),(v)=>{
    const points=Number(v.scorePoints);
    if(!Number.isFinite(points)||points<-100||points>100){notify('Points must be between -100 and 100.');return;}
    if(v.scoreOperator!=='filled'&&!v.scoreValue){notify('Enter a value to match.');return;}
    data.scoring.push({id:crypto.randomUUID(),module:v.scoreModule,field:v.scoreField,operator:v.scoreOperator,value:v.scoreValue,points,persona:v.scorePersona});
    rescoreAll();
    finish('Scoring rule saved and records re-scored');
  });
}
function runAutomations(module, record, isNew) {
  const tasks=[];
  for (const rule of data.automations) {
    if (rule.active===false || rule.module!==module) continue;
    if (rule.trigger==='created' && !isNew) continue;
    if (rule.field && String(record[rule.field]??'').toLowerCase()!==String(rule.value??'').toLowerCase()) continue;
    if (rule.action==='set-field' && rule.actionField) record[rule.actionField]=rule.actionValue;
    if (rule.action==='assign-owner') record.owner=rule.actionValue;
    if (rule.action==='create-task') {
      const who=name(module,record);
      tasks.push({id:crypto.randomUUID(),type:'Tasks',name:`${rule.actionValue||'Follow up'}: ${who}`,date:plusDays(rule.days),status:'Not Started',owner:record.owner??'',contact:module==='contacts'?who:module==='deals'?(record.contact??''):'',...(module==='leads'?{leadId:record.id}:{}),...(module==='deals'?{dealId:record.id}:{}),automated:rule.name});
    }
  }
  return tasks;
}
function automationSettings() {
  const fieldOptions=(module)=>[...forms[module].fields.filter(([, ,type])=>type!=='textarea'&&type!=='pipelines').map(([label,key])=>[label,key]),...(scoredModules.includes(module)?[['Grade (Hot/Warm/Cold)','grade'],['Persona','persona']]:[])];
  const describe=(r)=>{
    const when=`When a ${forms[r.module].label.toLowerCase()} is ${r.trigger==='created'?'created':'created or edited'}`;
    const cond=r.field?` and ${escape(fieldOptions(r.module).find(([,k])=>k===r.field)?.[0]??r.field)} is "${escape(r.value)}"`:'';
    const act=r.action==='create-task'?`create task "${escape(r.actionValue||'Follow up')}" due in ${Number(r.days||0)} day(s)`:r.action==='assign-owner'?`assign owner ${escape(r.actionValue||'Unassigned')}`:`set ${escape(fieldOptions(r.module).find(([,k])=>k===r.actionField)?.[0]??r.actionField)} to "${escape(r.actionValue)}"`;
    return `${when}${cond}, ${act}.`;
  };
  const rows=data.automations.map((r)=>`<div class="record-note" style="border:1px solid var(--edge);border-radius:8px;padding:10px 12px;margin:8px 0"><p style="margin:0 0 6px"><strong>${escape(r.name)}</strong> ${r.active===false?'<em>(off)</em>':''}</p><p style="margin:0 0 8px">${describe(r)}</p>${action('toggle-automation',r.active===false?'Turn on':'Turn off',{class:'outline',data:{id:r.id}})} ${action('delete-automation','Delete',{class:'secondary',data:{id:r.id}})}</div>`).join('');
  return `<section class="settings-content"><h3>Automation</h3><p>Workflow rules run automatically when records are saved in this workspace.</p>${rows||'<p><em>No workflow rules yet.</em></p>'}${action('new-automation','New Workflow Rule',{class:'primary'})}</section>`;
}
function newAutomation(module='leads') {
  const fieldOptions=[...forms[module].fields.filter(([, ,type])=>type!=='textarea'&&type!=='pipelines'),...(scoredModules.includes(module)?[['Grade (Hot/Warm/Cold)','grade'],['Persona','persona']]:[])];
  const opt=(list,sel)=>list.map(([label,key])=>`<option value="${escape(key)}" ${key===sel?'selected':''}>${escape(label)}</option>`).join('');
  drawer('New Workflow Rule',`<label class="form-row"><span>Rule name</span><input name="ruleName" required></label>
<label class="form-row"><span>Module</span><select name="ruleModule" data-automation-module>${Object.entries(automationModules).map(([k,l])=>`<option value="${k}" ${k===module?'selected':''}>${l}</option>`).join('')}</select></label>
<label class="form-row"><span>Run when</span><select name="ruleTrigger"><option value="created">Record is created</option><option value="saved">Record is created or edited</option></select></label>
<label class="form-row"><span>Only if field</span><select name="ruleField"><option value="">(any record)</option>${opt(fieldOptions)}</select></label>
<label class="form-row"><span>Equals</span><input name="ruleValue" placeholder="e.g. Trade Show"></label>
<label class="form-row"><span>Action</span><select name="ruleAction"><option value="create-task">Create a follow-up task</option><option value="set-field">Set a field value</option><option value="assign-owner">Assign owner</option></select></label>
<label class="form-row"><span>Field to set</span><select name="ruleActionField">${opt(fieldOptions)}</select></label>
<label class="form-row"><span>Value / task subject / owner</span><input name="ruleActionValue" placeholder="e.g. Call back"></label>
<label class="form-row"><span>Task due in (days)</span><input name="ruleDays" type="number" min="0" value="1"></label>`,drawerButtons(),(v)=>{
    if(!v.ruleName){notify('Enter a rule name.');return;}
    if(v.ruleAction==='set-field'&&!v.ruleActionField){notify('Pick the field to set.');return;}
    if(v.ruleAction==='assign-owner'&&v.ruleActionValue&&!activeUsers().some((u)=>u.name===v.ruleActionValue)){notify(`Owner must be an existing user: ${data.users.map((u)=>u.name).join(', ')||'add a user first'}`);return;}
    data.automations.push({id:crypto.randomUUID(),name:v.ruleName,module:v.ruleModule,trigger:v.ruleTrigger,field:v.ruleField,value:v.ruleValue,action:v.ruleAction,actionField:v.ruleActionField,actionValue:v.ruleActionValue,days:Math.max(0,Number(v.ruleDays)||0),active:true});
    finish('Workflow rule saved');
  });
}
function phoneDigits(value) { return String(value??'').replace(/[^\d+]/g,'').replace(/^\+/,''); }
function communicationBar(module,record) {
  if (!['leads','contacts'].includes(module)) return '';
  const phone=record.phone||record.mobile||'';
  const buttons=[
    record.email?action('send-email','✉ Email',{class:'outline',data:{module,id:record.id}}):'',
    phone?action('log-call','☎ Call',{class:'outline',data:{module,id:record.id}}):'',
    phone?action('whatsapp','WhatsApp',{class:'outline',data:{module,id:record.id}}):'',
  ].filter(Boolean).join(' ');
  return buttons?`<p style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">${buttons}</p>`:'<p><small>Add an email or phone number to email, call or WhatsApp this record.</small></p>';
}
function addRecordNote(module,id,text) {
  const key=`${module}:${id}`;
  data.recordNotes[key]=[...(data.recordNotes[key]??[]),{text,at:new Date().toISOString(),author:defaultOwner()}];
}
function detail(module,id) {
  const record=data[module].find((r)=>r.id===id);
  if(!record) return;
  const fields=[...forms[module].fields,...(module==='activities'?[...(activityTypeFields[record.type]??[]),...activityReminderFields]:[]),...customFields(module)];
  const recordName=name(module,record);
  const byContact=(r)=>r.contactId?r.contactId===id:r.contact===recordName;
  const byCompany=(r)=>r.companyId?r.companyId===id:r.company===record.name;
  const related=[
    ['Related Contacts','contacts',module==='companies'?data.contacts.filter(byCompany):module==='deals'?data.contacts.filter((c)=>record.contactId?c.id===record.contactId:name('contacts',c)===record.contact):[]],
    ['Related Deals','deals',module==='contacts'?data.deals.filter(byContact):module==='companies'?data.deals.filter(byCompany):[]],
    ['Activities','activities',module==='contacts'?data.activities.filter(byContact):module==='deals'?data.activities.filter((a)=>a.dealId===id):[]],
  ];
  const relatedLabel=(mod,r)=>escape(name(mod,r))+(mod==='deals'?` · ${escape(r.stage??'')} · ${money(r.amount)}`:mod==='activities'?` · ${escape(r.type??'')} · ${escape(r.date||'No date')} · ${escape(r.status??'')}`:'');
  if (module==='companies') {
    related.unshift(['Parent Company','companies',record.parentCompany?data.companies.filter((c)=>c.name===record.parentCompany&&c.id!==id):[]],['Child Companies','companies',data.companies.filter((c)=>c.parentCompany===record.name&&c.id!==id)]);
  }
  if (module==='contacts') {
    related.unshift([`Related Contact${record.relationship?` (${escape(record.relationship)})`:''}`,'contacts',record.relatedContact?data.contacts.filter((c)=>name('contacts',c)===record.relatedContact&&c.id!==id):[]],['Linked From','contacts',data.contacts.filter((c)=>c.relatedContact===recordName&&c.id!==id)]);
  }
  const relatedHtml=related.filter(([, ,list])=>list.length).map(([title,mod,list])=>`<h3>${title} (${list.length})</h3>${list.map((r)=>`<p>${action('detail',relatedLabel(mod,r),{class:'link-button',data:{module:mod,id:r.id}})}</p>`).join('')}`).join('');
  const noteKey=`${module}:${id}`;
  const notes=data.recordNotes[noteKey]??[];
  const linkedActivities=module==='leads'?data.activities.filter((a)=>a.leadId===id):module==='contacts'?data.activities.filter(byContact):module==='deals'?data.activities.filter((a)=>a.dealId===id):module==='companies'?data.activities.filter((a)=>data.contacts.some((c)=>byCompany(c)&&a.contact===name('contacts',c))):[];
  const linkedDeals=module==='contacts'?data.deals.filter(byContact):module==='companies'?data.deals.filter(byCompany):[];
  const events=[
    ...notes.map((n)=>({at:n.at,icon:/^Email sent/.test(n.text)?'✉':/^WhatsApp sent/.test(n.text)?'💬':'📝',title:n.text,meta:n.author||''})),
    ...linkedActivities.map((a)=>({at:a.date?`${a.date}T${a.startTime||'09:00'}`:a.createdAt??'',icon:a.type==='Calls'?'☎':a.type==='Events'?'📅':'✔',title:`${a.type==='Calls'?'Call':a.type==='Events'?'Event':'Task'}: ${a.name}`,meta:[a.status,a.callResult,a.automated?'automated':''].filter(Boolean).join(' · ')})),
    ...linkedDeals.map((d)=>({at:d.createdAt??'',icon:'💼',title:`Deal: ${d.name}`,meta:`${d.stage??''} · ${money(d.amount)}`})),
    ...(record.createdAt?[{at:record.createdAt,icon:'➕',title:`${forms[module].label} created`,meta:record.owner?`Owner: ${record.owner}`:''}]:[]),
  ].filter((e)=>e.at).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  const when=(at)=>{const d=new Date(at);return Number.isNaN(d.getTime())?escape(at):escape(d.toLocaleString([], {dateStyle:'medium',timeStyle:'short'}));};
  const scoreHtml=scoredModules.includes(module)&&record.score!==undefined&&record.score!==''?`<p style="margin:10px 0"><strong>Score ${escape(record.score)}/100</strong> · ${escape(record.grade)} · ${escape(record.persona)}</p>`:'';
  const notesHtml=module==='users'?'':`${scoreHtml}<h3>Timeline (${events.length})</h3>${events.map((e)=>`<div class="record-note" style="border-left:3px solid var(--edge);padding:6px 10px;margin:6px 0"><p style="margin:0 0 2px;white-space:pre-wrap">${e.icon} ${escape(e.title)}</p><small>${when(e.at)}${e.meta?' · '+escape(e.meta):''}</small></div>`).join('')||'<p><em>Nothing yet.</em></p>'}<h3>Add a note</h3><label class="form-row"><span>New note</span><textarea name="noteText" placeholder="Add a note"></textarea></label><p><button type="submit" class="outline">Add Note</button></p>`;
  const show=(key,value)=>['amount','revenue'].includes(key)&&value!==''&&value!==undefined?money(value):value;
  const converted=module==='leads'&&isConverted(record);
  const edit=module==='leads'?leadEditButton(record,'outline'):shared&&module==='users'?'':action('edit','Edit',{class:'outline',data:{module,id}});
  const convert=module==='leads'&&!converted?action('convert-lead','Convert Lead',{class:'primary',data:{id}}):'';
  const conversion=converted?leadConversionLinks(record):'';
  const followUp=module==='leads'?leadFollowUps(record):'';
  const parent=module==='activities'&&record.leadId?data.leads.find((lead)=>lead.id===record.leadId):null;
  drawer(name(module,record),`<div class="drawer-heading"><h3>${forms[module].label} Information</h3><div class="drawer-actions">${edit}${convert}</div></div><dl class="record-details">${fields.map(([label,key])=>`<dt>${escape(label)}</dt><dd>${escape(show(key,record[key])||'—')}</dd>`).join('')}${parent?`<dt>Lead</dt><dd>${action('detail',escape(name('leads',parent)),{class:'link-button',data:{module:'leads',id:parent.id}})}</dd>`:''}</dl>${communicationBar(module,record)}${followUp}${conversion}${relatedHtml}${notesHtml}`,`${canAdmin()&&!(shared&&module==='users')?action('delete','Delete',{class:'secondary',data:{module,id}}):''}<span class="spacer"></span>${action('close-drawer','Close',{class:'secondary'})}`,module==='users'?null:(values)=>{
    const text=(values.noteText??'').trim();
    if(!text){notify('Write a note first.');return;}
    data.recordNotes[noteKey]=[...notes,{text,at:new Date().toISOString(),author:defaultOwner()}];
    save().then((ok)=>{if(ok!==false){notify('Note added');detail(module,id);}});
  });
}

function notificationKey() {
  const scope=shared&&cloud.viewer?`${cloud.viewer.role==='personal'?'personal':'team'}:${cloud.viewer.id}`:'local';
  return `bigin-read-notifications:${scope}`;
}

function dueNotifications(now=new Date()) {
  const today=iso(now);
  return data.activities.flatMap((activity)=>{
    if (!activity.date || !/^\d{4}-\d{2}-\d{2}$/.test(activity.date) || ['Completed','Deferred'].includes(activity.status)) return [];
    if (shared&&cloud.viewer) {
      const owner=(activity.owner??'').trim().toLowerCase();
      if (owner?owner!==cloud.viewer.name.trim().toLowerCase():cloud.viewer.role==='member') return [];
    }
    const offset=reminderOffsets[activity.reminder];
    let reason=activity.date<today?'Overdue':'';
    if (!reason&&Number.isInteger(offset)) {
      const reminder=new Date(`${activity.date}T${activity.reminderTime||'09:00'}`);
      reminder.setDate(reminder.getDate()-offset);
      if (now>=reminder) reason=activity.date===today?'Due today':'Scheduled reminder';
    } else if (!reason&&activity.date===today) reason='Due today';
    if (!reason) return [];
    const key=JSON.stringify([activity.id,activity.date,reason,activity.reminder??'',activity.reminderTime??'']);
    return [{activity,reason,key}];
  }).sort((a,b)=>a.activity.date.localeCompare(b.activity.date));
}

function readNotificationKeys() {
  const saved=browserSnapshot(localStore,notificationKey());
  return new Set(Array.isArray(saved)?saved:[]);
}

const alerted=new Set();
function pushDesktopAlerts(force=false) {
  if (!('Notification' in window) || Notification.permission!=='granted') return;
  const seen=readNotificationKeys();
  for (const {activity,reason,key} of dueNotifications()) {
    if (seen.has(key) || alerted.has(key)) continue;
    alerted.add(key);
    try { new Notification(`${reason||'Reminder'}: ${activity.name}`,{body:`${activity.type??'Task'} due ${activity.date}`,tag:key}); } catch {}
  }
}
function updateNotificationBadge() {
  pushDesktopAlerts();
  const seen=readNotificationKeys();
  const count=dueNotifications().filter(({key})=>!seen.has(key)).length;
  const badge=$('notification-count');
  badge.hidden=count===0;
  badge.textContent=count>99?'99+':String(count);
  $('notification-bell').setAttribute('aria-label',count?`Notifications, ${count} unread`:'Notifications');
}

function markNotificationsRead(keys) {
  const seen=readNotificationKeys();
  for (const key of keys) seen.add(key);
  try {localStore.setItem(notificationKey(),JSON.stringify([...seen].slice(-1000)));} catch {}
  updateNotificationBadge();
}

function showNotifications() {
  const entries=dueNotifications(), seen=readNotificationKeys();
  const items=entries.map(({activity,reason,key})=>`<li>${action('open-notification',`<strong>${escape(activity.name)}</strong><small>${reason} · ${escape(activity.date)}${seen.has(key)?'':' · Unread'}</small>`,{class:seen.has(key)?'':'unread',data:{id:activity.id}})}</li>`).join('');
  const alertsButton=!('Notification' in window)?'':Notification.permission==='granted'?'<p><small>Desktop alerts are on for this browser.</small></p>':action('enable-alerts','Turn on desktop alerts',{class:'outline'});
  drawer('Notifications',`${alertsButton}${items?`<ul class="notification-list">${items}</ul>`:'<p>No activity reminders right now.</p>'}`,
    `${entries.some(({key})=>!seen.has(key))?action('read-all-notifications','Mark all as read',{class:'secondary'}):''}<span class="spacer"></span>${action('close-drawer','Close',{class:'secondary'})}`,null);
}

function leadFollowUps(lead) {
  const tasks=data.activities.filter((record)=>record.leadId===lead.id&&record.type==='Tasks');
  return `<div class="drawer-heading"><h3>Follow-up tasks</h3>${action('lead-follow-up','Schedule Follow-Up',{class:'outline',data:{id:lead.id}})}</div>
    ${tasks.map((task)=>`<p>${action('detail',escape(task.name),{class:'link-button',data:{module:'activities',id:task.id}})} · ${escape(task.date)} · ${escape(task.status)}</p>`).join('')}`;
}

function scheduleLeadFollowUp(id) {
  const lead=data.leads.find((record)=>record.id===id);
  if (!lead) return;
  editRecord('activities',null,{
    type:'Tasks',leadId:id,name:`Follow up with ${name('leads',lead)}`,owner:lead.owner||cloud.viewer?.name||'',
  });
}

function addCourseInquiryLayout() {
  if (!canAdmin()||isCourseInquiry()) return;
  drawer('Use Course Inquiry Layout',`<p>Add Course Opted, Disposition, assignment, call counter, and campaign fields to Leads in this workspace.</p><p>Disposition starts with Follow-Up, No Answer, and Call Back. You can edit the choices in Settings → Fields.</p>`,
    `<span class="spacer"></span>${action('close-drawer','Cancel',{class:'secondary'})}<button type="submit" class="primary">Apply Layout</button>`,()=>{
      const fields=data.fields.leads??[];
      const labels=new Set(fields.map((entry)=>entry.label.trim().toLowerCase()));
      const additions=courseInquiryFields.filter((entry)=>!labels.has(entry.label.toLowerCase()));
      data.fields.leads=[...fields,...additions.map((entry)=>({...entry,key:`custom_${crypto.randomUUID()}`}))];
      data.preferences.leadLayout='course-inquiry';
      finish('Course inquiry layout applied');
    });
}

function saveDropdownChoices(list) {
  const unique=new Map();
  for (const entry of list.split(/\r?\n/).map((value)=>value.trim()).filter(Boolean)) {
    if (!unique.has(entry.toLowerCase())) unique.set(entry.toLowerCase(),entry);
  }
  const choices=[...unique.values()];
  if (!choices.length||choices.length>100||choices.some((entry)=>entry.length>200)) {
    notify('Enter 1 to 100 choices, one per line and at most 200 characters each.');
    return null;
  }
  return choices;
}

function editFieldOptions(module,key) {
  if (!canAdmin()) return;
  const custom=(data.fields[module]??[]).find((entry)=>entry.key===key&&entry.type==='picklist');
  if (!custom) return;
  drawer(`Edit ${custom.label} choices`,field(['Choices, one per line','options','textarea'],{options:custom.options.join('\n')}),drawerButtons(),({options})=>{
    const choices=saveDropdownChoices(options);
    if (!choices) return;
    data.fields[module]=data.fields[module].map((entry)=>entry.key===key?{...entry,options:choices}:entry);
    finish('Choices saved');
  });
}

function leadConversionLinks(lead) {
  const links=[['contacts','Contact',lead.convertedContactId],['companies','Account',lead.convertedCompanyId],['deals','Deal',lead.convertedDealId]];
  return `<h3>Conversion records</h3>${links.filter(([, ,id])=>id).map(([module,label,id])=>{
    const record=data[module].find((row)=>row.id===id);
    return `<p>${label} · ${record?action('detail',escape(name(module,record)),{class:'link-button',data:{module,id}}):'Record unavailable'}</p>`;
  }).join('')}`;
}

function leadMatches(lead) {
  const normalize=(value)=>(value??'').trim().toLowerCase();
  const companyName=normalize(lead.company);
  const companies=data.companies.filter((record)=>normalize(record.name)===companyName);
  const company=companies[0];
  const email=normalize(lead.email);
  const fullName=normalize(name('leads',lead));
  const contacts=data.contacts.filter((record)=>{
    const match=email?normalize(record.email)===email:!record.email&&normalize(name('contacts',record))===fullName;
    const compatible=record.companyId?record.companyId===company?.id:!record.company||normalize(record.company)===companyName;
    return match&&compatible;
  });
  return {company,contact:contacts[0],ambiguous:companies.length>1||contacts.length>1};
}

function convertLead(id) {
  const lead=data.leads.find((record)=>record.id===id);
  if (!lead||isConverted(lead)) return;
  if (!lead.company?.trim()) {notify('Edit the lead and add a company before converting.');return;}
  const matches=leadMatches(lead);
  if (matches.ambiguous) {notify('More than one matching contact or company exists. Resolve the duplicate records first.');return;}
  const availablePipeline=data.pipelines.find((pipeline)=>stagesFor(pipeline).length>0);
  const hasPipeline=Boolean(availablePipeline);
  const dealFields=[['Deal Name','dealName'],['Pipeline','pipeline','pipelines'],['Stage','stage','stages'],['Amount','amount','number'],['Closing Date','date','date']];
  const pipeline=stagesFor().length?ui.pipeline:availablePipeline;
  const defaults={pipeline,stage:stagesFor(pipeline)[0]};
  const account=matches.company?`Use existing account ${escape(matches.company.name)}.`:`Create account ${escape(lead.company)} in Companies.`;
  const contact=matches.contact?`Use existing contact ${escape(name('contacts',matches.contact))}.`:`Create contact ${escape(name('leads',lead))}.`;
  drawer('Convert Lead',`<div class="drawer-heading"><h3>${escape(name('leads',lead))}</h3></div><p>${account}</p><p>${contact}</p>${hasPipeline?`<details><summary>Create a deal (optional)</summary><p>Enter a deal name to create a deal during conversion.</p>${dealFields.map((f)=>field(f,defaults)).join('')}</details>`:'<p>To include a deal, create a pipeline and stage before converting.</p>'}`,
    `<span class="spacer"></span>${action('close-drawer','Cancel',{class:'secondary'})}<button type="submit" class="primary">Convert</button>`,(values)=>{
      const active=data.leads.find((record)=>record.id===id);
      if (!active||isConverted(active)) {notify('This lead has already been converted.');return;}
      if (values.dealName&&(!data.pipelines.includes(values.pipeline)||!stagesFor(values.pipeline).includes(values.stage))) {
        notify('Select an existing pipeline and stage for the deal.');
        return;
      }
      const current=leadMatches(active);
      if (current.ambiguous) {notify('Resolve matching duplicate records first.');return;}
      const owner=active.owner||cloud.viewer?.name||'';
      const address=Object.fromEntries(addressFields.map(([,key])=>[key,active[key]??'']));
      const phone=active.phone||active.mobile||'';
      const company=current.company??{id:crypto.randomUUID(),name:active.company,owner,phone,website:active.website??'',industry:active.industry??'',...address};
      const contact=current.contact??{id:crypto.randomUUID(),first:active.first??'',last:active.last,owner,title:active.title??'',email:active.email??'',phone,description:active.description??'',...address};
      const linkedContact={...contact,company:company.name,companyId:company.id};
      const deal=values.dealName?{
        id:crypto.randomUUID(),name:values.dealName,owner,contact:name('contacts',linkedContact),contactId:linkedContact.id,
        company:company.name,companyId:company.id,pipeline:values.pipeline,stage:values.stage,amount:values.amount,date:values.date,source:active.source??'',
      }:null;
      if (!current.company) data.companies.push(company);
      if (current.contact) data.contacts=data.contacts.map((record)=>record.id===linkedContact.id?linkedContact:record);
      else data.contacts.push(linkedContact);
      if (deal) data.deals.push(deal);
      data.leads=data.leads.map((record)=>record.id===id?{
        ...record,status:'Converted',convertedAt:new Date().toISOString(),convertedContactId:linkedContact.id,
        convertedCompanyId:company.id,convertedDealId:deal?.id??'',
      }:record);
      finish(deal?'Lead converted to a contact, account, and deal':'Lead converted to a contact and account');
    });
}
async function finish(message) {
  if (!await save()) return false;
  closeDrawer();render();notify(message);
  return true;
}
function inputDrawer(title,label,value,onSubmit,extraFields=[]) {
  drawer(title,field([label,'value','required'],{value})+extraFields.map((f)=>field(f)).join(''),drawerButtons(),onSubmit);
}
function createPipeline(afterSave) {
  if (!canAdmin()) return;
  inputDrawer('Create Pipeline','Pipeline Name','',async ({value,firstStage})=>{
    if (!value || data.pipelines.some((pipeline)=>pipeline.toLowerCase()===value.toLowerCase())) {
      notify('Enter a unique pipeline name');
      return;
    }
    if (!firstStage) {
      notify('Enter a first stage name');
      return;
    }
    data.pipelines.push(value);
    data.preferences[pipelineStageKey(value)]=[firstStage];
    ui.pipeline=value;
    if (await finish('Pipeline created')) afterSave?.();
  },[['First Stage','firstStage','required']]);
}
function localRecords() {
  const offlineRecords=cloud.viewer?.role==='personal' ? browserSnapshot(sessionStorage,demoStorageKey) : browserSnapshot(localStorage,legacyStorageKey);
  return recordModules.flatMap((module)=>(offlineRecords?.[module]??[])
    .filter((record)=>record.id && !record.id.endsWith('-demo') && !data[module].some((current)=>current.id===record.id))
    .map((record)=>({module,record})));
}
function importBrowserRecords() {
  if (!shared || !canAdmin()) return;
  const records=localRecords();
  if (!records.length) return;
  const label=cloud.viewer?.role==='personal'?'your personal workspace':'the shared workspace';
  drawer('Import browser records',`<p>Add ${records.length} records saved in this browser to ${label}.</p>`,
    `<span class="spacer"></span>${action('close-drawer','Cancel',{class:'secondary'})}<button type="submit" class="primary">Import Records</button>`,()=>{
    for (const {module,record} of records) {
      data[module].push(record);
      if (module==='deals') {
        if (record.pipeline&&!data.pipelines.includes(record.pipeline)) data.pipelines.push(record.pipeline);
        const pipelineStages=stagesFor(record.pipeline);
        if (record.stage&&!pipelineStages.includes(record.stage)) {
          data.preferences[pipelineStageKey(record.pipeline)]=[...pipelineStages,record.stage];
        }
      }
    }
    ui.pipeline??=data.pipelines[0];
    finish('Browser records imported');
  });
}
async function teamAccessRequest(method='GET',email) {
  const options=method==='GET'?{cache:'no-store'}:{method,headers:{'Content-Type':'application/json','X-CRM-Request':'workspace'},body:JSON.stringify({email})};
  const response=await fetch('/api/team-access',options);
  const result=await response.json();
  if (!response.ok) throw new Error(result.error||'Unable to update team access.');
  return result.emails;
}
function teamAccessDrawer(emails) {
  if (cloud.viewer?.role!=='owner') return;
  drawer('Manage Team Access',
    `<p>Approve the email a teammate uses to sign in with ChatGPT. Then they can open the CRM link and access your team workspace.</p>${field(['Sign-in email','email','email'])}<div class="team-access"><h3>Approved teammates</h3>${emails.length?`<ul>${emails.map((email)=>`<li>${escape(email)} &nbsp; ${action('remove-team-access','Remove',{class:'link-button',data:{email}})}</li>`).join('')}</ul>`:'<p>No teammates approved yet.</p>'}</div>`,
    `<span class="spacer"></span>${action('close-drawer','Close',{class:'secondary'})}<button type="submit" class="primary">Approve Access</button>`,async ({email})=>{
      try {teamAccessDrawer(await teamAccessRequest('PUT',email));notify('Team access approved');}
      catch(error){notify(error.message);}
    });
}
function closePopup(){ $('popup').hidden=true; }
function popup(anchor,items) {
  const panel=$('popup'), rect=anchor.getBoundingClientRect();
  panel.innerHTML=items.join('');
  panel.hidden=false;
  panel.style.left=`${Math.max(5,Math.min(rect.left,innerWidth-panel.offsetWidth-8))}px`;
  panel.style.top=`${rect.bottom+panel.offsetHeight<innerHeight-8?rect.bottom+4:Math.max(5,rect.top-panel.offsetHeight-4)}px`;
}
function csvRows(source) {
  const rows=[];
  let values=[], value='', quoted=false;
  for(let i=0;i<source.length;i++){
    const ch=source[i];
    if(ch==='"'){
      if(quoted&&source[i+1]==='"'){value+='"';i++;}
      else quoted=!quoted;
    }else if(!quoted&&(ch===','||ch==='\n'||ch==='\r')){
      values.push(value);value='';
      if(ch!==','){
        rows.push(values);values=[];
        if(ch==='\r'&&source[i+1]==='\n')i++;
      }
    }else value+=ch;
  }
  values.push(value);
  if(values.some(Boolean)) rows.push(values);
  return rows;
}
function exportRecords(module) {
  const fields=cols(module);
  const quote=(value)=>'"'+String(value??'').replaceAll('"','""')+'"';
  const csv=[fields.map(([label])=>quote(label)),...data[module].filter((r)=>!ui.selected.size||ui.selected.has(r.id)).map((r)=>fields.map(([,key],i)=>quote(i===0?name(module,r):r[key])))].map((row)=>row.join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;link.download=`${module}.csv`;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function search() {
  const query=searchBox().value.trim().toLowerCase(), scope=$('search-scope').value;
  const result=$('search-results');
  if(!query){result.hidden=true;return;}
  const modules=scope==='All'?navigation.map(([id])=>id).filter((id)=>forms[id]):[scope];
  const matches=modules.flatMap((module)=>data[module].filter((r)=>Object.values(r).some((v)=>String(v).toLowerCase().includes(query))).map((r)=>action('search-result',escape(name(module,r))+' · '+forms[module].label,{data:{module,id:r.id}})));
  result.innerHTML=matches.slice(0,12).join('')||'<div class="dialog-filter">No results found</div>';
  result.hidden=false;
}

const popupActions={
  quick:(button)=>popup(button,recordModules.map((module)=>action('create',forms[module].label,{data:{module}}))),
  views:(button,{module})=>{
    const builtIn={leads:['Open Leads','Converted Leads'],contacts:['Contacts With Open Pipelines','Without Pipelines','Untouched'],products:['Active Products','Inactive Products']};
    const choices=[forms[module].title,...(builtIn[module]??[]),...(data.views[module]??[]).map((view)=>view.name)];
    popup(button,[...choices.map((value)=>action('select-view',escape(value),{data:{value}})),action('new-view','Create View',{data:{module}})]);
  },
  more:(button,{module})=>popup(button,[
    ...(module==='leads'&&canAdmin()&&!isCourseInquiry()?[action('course-layout','Use Course Inquiry Layout')]:[]),
    action('import','Import From a File',{data:{module}}),action('export','Export CSV',{data:{module}}),...(canAdmin()?[action('field','Create Field',{data:{module}})]:[]),
  ]),
  'create-options':(button,{module})=>popup(button,[action('create',`Create ${forms[module].label}`,{data:{module}}),action('import','Import From a File',{data:{module}})]),
  bulk:(button,{module})=>popup(button,[...(canAdmin()?[action('mass-update','Mass update',{data:{module}}),action('change-owner','Change owner',{data:{module}})]:[]),action('export','Export selected',{data:{module}}),...(canAdmin()?[action('delete','Delete selected',{data:{module}})]:[])]),
  'sort-menu':(button,{module})=>popup(button,cols(module).map(([label,key])=>action('sort',escape(label),{data:{key}}))),
  dashboards:(button)=>popup(button,[...data.dashboards.map((value)=>action('select-dashboard',escape(value),{data:{value}})),action('new-dashboard','Create Dashboard')]),
  'dashboard-more':(button)=>popup(button,[action('new-dashboard','Create Dashboard'),action('component','Add Component')]),
  profile:(button)=>popup(button,[`<div class="dialog-filter">${avatar($('profile').textContent)}${escape(cloud.viewer?.name??data.users[0]?.name??'Workspace profile')}</div>`,action('go-settings','Settings'),action('theme','Toggle dark mode'),...(shared?[
    ...(cloud.viewer?.hasTeam?[`<a href="/?workspace=${cloud.viewer.role==='personal'?'team':'personal'}#/contacts">${cloud.viewer.role==='personal'?'Switch to team workspace':'Switch to personal workspace'}</a>`]:[]),
    '<a href="/demo" target="_top">Open demo sign-in</a>','<a href="/signout-with-chatgpt" target="_top">Sign out</a>',
  ]:[])]),
};

const normalActions={
  notifications:()=>showNotifications(),
  'read-all-notifications':()=>{
    markNotificationsRead(dueNotifications().map(({key})=>key));
    showNotifications();
  },
  'open-notification':({id})=>{
    const entry=dueNotifications().find(({activity})=>activity.id===id);
    if (entry) markNotificationsRead([entry.key]);
    detail('activities',id);
  },
  'refresh-workspace':()=>refreshWorkspace(),
  'import-local':()=>importBrowserRecords(),
  'team-access':async ()=>{
    try {teamAccessDrawer(await teamAccessRequest());} catch(error){notify(error.message);}
  },
  'remove-team-access':async ({email})=>{
    try {teamAccessDrawer(await teamAccessRequest('DELETE',email));notify('Team access removed');} catch(error){notify(error.message);}
  },
  'close-banner':()=>{$('banner').hidden=true;},
  'new-automation':()=>newAutomation(),
  'new-scoring':()=>newScoring(),
  'delete-scoring':({id})=>{data.scoring=data.scoring.filter((r)=>r.id!==id);rescoreAll();finish('Scoring rule deleted');},
  'rescore-all':()=>{rescoreAll();finish('All records re-scored');},
  'toggle-automation':({id})=>{data.automations=data.automations.map((r)=>r.id===id?{...r,active:r.active===false}:r);finish('Workflow rule updated');},
  'delete-automation':({id})=>{data.automations=data.automations.filter((r)=>r.id!==id);finish('Workflow rule deleted');},
  'send-email':({module,id})=>{
    const record=data[module].find((r)=>r.id===id); if(!record) return;
    drawer(`Email ${name(module,record)}`,`<label class="form-row"><span>To</span><input value="${escape(record.email)}" disabled></label><label class="form-row"><span>Subject</span><input name="emailSubject" required></label><label class="form-row"><span>Message</span><textarea name="emailBody" rows="8"></textarea></label><p><small>Opens your email app with this message ready to send, and logs it on the record.</small></p>`,drawerButtons(),(v)=>{
      if(!v.emailSubject){notify('Enter a subject.');return;}
      window.location.href=`mailto:${encodeURIComponent(record.email)}?subject=${encodeURIComponent(v.emailSubject)}&body=${encodeURIComponent(v.emailBody??'')}`;
      addRecordNote(module,id,`Email sent: ${v.emailSubject}${v.emailBody?`\n${v.emailBody}`:''}`);
      finish('Email opened in your mail app and logged').then(()=>detail(module,id));
    });
  },
  'log-call':({module,id})=>{
    const record=data[module].find((r)=>r.id===id); if(!record) return;
    const phone=record.phone||record.mobile;
    window.location.href=`tel:${phone.replace(/[^\d+]/g,'')}`;
    drawer(`Log call with ${name(module,record)}`,`<p>Calling ${escape(phone)}…</p><label class="form-row"><span>Call result</span><select name="callResult">${['Interested','Not interested','No response','Busy','Requested callback'].map((o)=>`<option>${o}</option>`).join('')}</select></label><label class="form-row"><span>Duration (minutes)</span><input name="callDuration" type="number" min="0"></label><label class="form-row"><span>Notes</span><textarea name="callNotes"></textarea></label>`,drawerButtons(),(v)=>{
      if(Number(v.callDuration)<0){notify('Duration cannot be negative.');return;}
      const now=new Date();
      data.activities.push({id:crypto.randomUUID(),type:'Calls',name:`Call with ${name(module,record)}`,date:today(),startTime:now.toTimeString().slice(0,5),status:'Completed',callType:'Outbound',callResult:v.callResult,duration:v.callDuration,description:v.callNotes,owner:defaultOwner(),contact:module==='contacts'?name(module,record):'',...(module==='leads'?{leadId:id}:{})});
      finish('Call logged').then(()=>detail(module,id));
    });
  },
  'whatsapp':({module,id})=>{
    const record=data[module].find((r)=>r.id===id); if(!record) return;
    drawer(`WhatsApp ${name(module,record)}`,`<label class="form-row"><span>Message</span><textarea name="waText" rows="6">Hi ${escape(record.first||name(module,record))}, </textarea></label><p><small>Opens WhatsApp with this message. Include the country code in the phone number (e.g. +91…).</small></p>`,drawerButtons(),(v)=>{
      window.open(`https://wa.me/${phoneDigits(record.phone||record.mobile)}?text=${encodeURIComponent(v.waText??'')}`,'_blank','noopener');
      addRecordNote(module,id,`WhatsApp sent: ${v.waText??''}`);
      finish('WhatsApp opened and logged').then(()=>detail(module,id));
    });
  },
  'enable-alerts':async()=>{
    if(!('Notification' in window)){notify('This browser does not support desktop alerts.');return;}
    const result=await Notification.requestPermission();
    notify(result==='granted'?'Desktop alerts are on':'Desktop alerts were not allowed');
    if(result==='granted')pushDesktopAlerts(true);
    showNotifications();
  },
  'mass-update':({module})=>{
    const fields=[...forms[module].fields,...customFields(module)].filter(([, ,type])=>!['required','textarea','pipelines','stages'].includes(type)&&!['name','last','first'].includes(type));
    const choices=fields.filter(([,key])=>!['name','first','last','email'].includes(key));
    drawer(`Mass Update (${ui.selected.size} selected)`,`<label class="form-row"><span>Field</span><select name="massField">${choices.map(([label,key])=>`<option value="${escape(key)}">${escape(label)}</option>`).join('')}</select></label><label class="form-row"><span>New value</span><input name="massValue"></label>`,drawerButtons(),(values)=>{
      const field=choices.find(([,key])=>key===values.massField);
      if(!field) return;
      const [label,key,type]=field;
      if(Array.isArray(type)&&values.massValue&&!type.includes(values.massValue)){notify(`${label} must be one of: ${type.filter(Boolean).join(', ')}`);return;}
      if(nonNegativeFields.some(([k])=>k===key)&&Number(values.massValue)<0){notify(`${label} cannot be negative.`);return;}
      data[module]=data[module].map((r)=>ui.selected.has(r.id)?applyScoring(module,{...r,[key]:values.massValue}):r);
      const count=ui.selected.size;ui.selected.clear();
      finish(`${label} updated on ${count} record${count===1?'':'s'}`);
    });
  },
  'change-owner':({module})=>{
    const owners=['',...activeUsers().map((u)=>u.name)];
    drawer(`Change Owner (${ui.selected.size} selected)`,`<label class="form-row"><span>New owner</span><select name="newOwner">${owners.map((o)=>`<option value="${escape(o)}">${escape(o||'Unassigned')}</option>`).join('')}</select></label>`,drawerButtons(),(values)=>{
      data[module]=data[module].map((r)=>ui.selected.has(r.id)?{...r,owner:values.newOwner}:r);
      const count=ui.selected.size;ui.selected.clear();
      finish(`Owner changed on ${count} record${count===1?'':'s'}`);
    });
  },
  'focus-search':()=>searchBox().focus(),
  search:()=>{searchBox().focus();search();},
  'search-result':({module,id})=>{$('search-results').hidden=true;detail(module,id);},
  filters:()=>{ui.filterOpen=!ui.filterOpen;render();},
  'clear-filter':()=>{ui.filter='';ui.fieldFilters={};ui.page=1;render();},
  'select-view':({value})=>{ui.view=value;ui.page=1;ui.selected.clear();render();},
  mode:({mode})=>{ui.mode=mode;render();},
  page:({delta})=>{ui.page+=Number(delta);render();},
  sort:({key})=>{ui.descending=key===ui.sort?!ui.descending:false;ui.sort=key;render();},
  create:({module})=>editRecord(module),
  edit:({module,id})=>editRecord(module,id),
  detail:({module,id})=>detail(module,id),
  'convert-lead':({id})=>convertLead(id),
  'lead-follow-up':({id})=>scheduleLeadFollowUp(id),
  'course-layout':()=>addCourseInquiryLayout(),
  'edit-options':({module,key})=>editFieldOptions(module,key),
  'close-drawer':()=>closeDrawer(),
  import:({module})=>{
    const chooseFile=()=>{fileModule=module;$('import-file').click();};
    if (module==='deals' && !data.pipelines.length) {
      if (canAdmin()) createPipeline(chooseFile);
      else notify('The workspace owner needs to create a pipeline first.');
    }
    else chooseFile();
  },
  export:({module})=>exportRecords(module),
  delete:({module,id})=>{
    if (!canAdmin() || (shared&&module==='users')) return;
    const ids=id?new Set([id]):new Set(ui.selected);
    drawer(`Delete ${ids.size===1?forms[module].label:'Records'}`,`<p>Delete ${ids.size} ${ids.size===1?'record':'records'} from this workspace?</p>`,`${action('close-drawer','Cancel',{class:'secondary'})}<button type="submit" class="primary">Delete</button>`,()=>{
      data[module]=data[module].filter((r)=>!ids.has(r.id));
      ui.selected.clear();
      finish('Records deleted');
    });
  },
  field:({module})=>inputDrawer('Create Field','Field Label','',({value,type})=>{
    const label=value.trim();
    const entries=data.fields[module]??[];
    if(!label||cols(module).some(([current])=>current.toLowerCase()===label.toLowerCase())){notify('Enter a unique field label');return;}
    data.fields[module]=[...entries,{label,key:`custom_${crypto.randomUUID()}`,type:({Text:'text',Number:'number',Date:'date',Email:'email'})[type]}];
    finish('Field created');
  },[['Field Type','type',['Text','Number','Date','Email']]]),
  'new-view':({module})=>inputDrawer('Create View','View Name','',({value,query})=>{
    data.views[module]=[...(data.views[module]??[]),{name:value,query}];
    ui.view=value;finish('View created');
  },[['Search Criteria','query']]),
  pipeline:({value})=>{ui.pipeline=value;ui.page=1;render();},
  'new-pipeline':()=>createPipeline(),
  'stage-note':({stage})=>inputDrawer('Stage Description','Description',data.notes[stage]??'',({value})=>{data.notes[stage]=value;finish('Description saved');}),
  'new-stage':()=>inputDrawer('Create Stage','Stage Name','',({value})=>{
    const stages=[...stagesFor()];
    if (!value || stages.some((stage)=>stage.toLowerCase()===value.toLowerCase())) {notify('Enter a unique stage name');return;}
    const closed=stages.findIndex((stage)=>stage.startsWith('Closed'));
    stages.splice(closed<0?stages.length:closed,0,value);
    data.preferences[pipelineStageKey(ui.pipeline)]=stages;
    finish('Stage saved');
  }),
  templates:({value})=>drawer('Clone from a Template',`<h3>${escape(value)}</h3>${['Sales Pipeline','Customer Onboarding','Customer Support'].map((label)=>action('use-template',escape(label),{class:'outline',data:{value:label}})).join(' ')}`,action('close-drawer','Close',{class:'secondary'}),null),
  'use-template':({value})=>{
    if (data.pipelines.includes(value)) {
      ui.pipeline=value;closeDrawer();render();notify('This pipeline already exists');return;
    }
    data.pipelines.push(value);
    data.preferences[pipelineStageKey(value)]=[...(value==='Sales Pipeline'?zohoSalesStages:pipelineTemplate)];
    ui.pipeline=value;
    finish('Pipeline saved');
  },
  activity:({value})=>{Object.assign(ui,{activity:value,page:1,view:'',filter:'',filterOpen:false,selected:new Set()});render();},
  today:()=>{ui.date=new Date();render();},
  'calendar-mode':({value})=>{ui.calendarMode=value;render();},
  'calendar-shift':({delta})=>{
    if(ui.calendarMode==='Month') ui.date=new Date(ui.date.getFullYear(),ui.date.getMonth()+Number(delta),1);
    else ui.date.setDate(ui.date.getDate()+Number(delta)*(ui.calendarMode==='Week'?7:1));
    render();
  },
  'calendar-create':({date})=>editRecord('activities',null,{date,type:'Events'}),
  booking:()=>inputDrawer('Booking Pages','Page Name','',({value})=>{data.preferences['Booking Pages']=[...(data.preferences['Booking Pages']??[]),value];finish('Booking page saved locally');}),
  refresh:()=>shared?refreshWorkspace():render(),
  'select-dashboard':({value})=>{ui.dashboard=value;render();},
  'new-dashboard':()=>inputDrawer('Create Dashboard','Dashboard Name','',({value})=>{if(!data.dashboards.includes(value))data.dashboards.push(value);ui.dashboard=value;finish('Dashboard saved');}),
  component:()=>inputDrawer('Add Component','Component Name','',({value,module})=>{
    const id=Object.keys(forms).find((key)=>forms[key].title===module);
    data.components.push({name:value,module:id,dashboard:ui.dashboard});finish('Component added');
  },[['Module','module',Object.values(forms).map((f)=>f.title)]]),
  setting:({value})=>{ui.setting=value;ui.page=1;render();},
  'settings-tab':({value})=>{ui.settingsTab=value;render();},
  'setting-item':({section})=>inputDrawer(section,'Name','',({value})=>{data.preferences[section]=[...(data.preferences[section]??[]),value];finish('Configuration saved locally');}),
  'go-settings':()=>{location.hash='/settings';},
  notice:({panel})=>drawer(panel,`<p>No ${escape(panel.toLowerCase())} yet</p>`,action('close-drawer','Close',{class:'secondary'}),null),
  collapse:()=>{ui.collapsed=!ui.collapsed;render();},
  theme:()=>{
    const dark=document.documentElement.classList.toggle('dark');
    localStorage.setItem('bigin-theme',dark?'dark':'light');
  },
};

document.addEventListener('click',(event)=>{
  const button=event.target.closest('[data-action]');
  if(!$('popup').contains(event.target)&&(!button||!popupActions[button.dataset.action]))closePopup();
  if(!$('search-results').contains(event.target)&&!event.target.closest('.global-search'))$('search-results').hidden=true;
  if(button){
    const {action:id,...options}=button.dataset;
    if(cloud.saving || (shared&&cloud.revision===null&&id!=='refresh-workspace')) return;
    if(popupActions[id])popupActions[id](button,options);
    else {closePopup();normalActions[id]?.(options);}
  }
});
document.addEventListener('submit',async (event)=>{
  const form=event.target;
  if(!form.dataset.form)return;
  event.preventDefault();
  if (cloud.saving || (shared&&cloud.revision===null)) return;
  const values=Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,value.trim()]));
  if(form.dataset.form==='drawer')ui.drawer?.onSubmit?.(values);
  if(form.dataset.form==='filters'){
    ui.filter=values.query;
    ui.fieldFilters=Object.fromEntries(Object.entries(values).filter(([key,value])=>key.startsWith('field-')&&value).map(([key,value])=>[key.slice(6),value]));
    ui.page=1;ui.selected.clear();render();
  }
  if(form.dataset.form==='organization'&&canAdmin()){
    Object.assign(data.preferences,values);
    if(await save()) notify('Organization saved');
  }
});
document.addEventListener('change',(event)=>{
  const input=event.target;
  if (input.matches('[data-scoring-module]')) { newScoring(input.value); return; }
  if (input.matches('[data-automation-module]')) { const keep=input.form?.elements.namedItem('ruleName')?.value??''; newAutomation(input.value); requestAnimationFrame(()=>{const f=$('drawer').querySelector('[name="ruleName"]'); if(f) f.value=keep;}); return; }
  if (input.matches('select[name="pipeline"]')) {
    const selector=input.form?.elements.namedItem('stage');
    if (selector) {
      const stages=stagesFor(input.value), current=selector.value;
      selector.replaceChildren(...stages.map((stage)=>new Option(stage,stage)));
      if (stages.includes(current)) selector.value=current;
    } else if (ui.route==='settings'&&ui.setting==='Stages') {
      ui.pipeline=input.value;
      render();
    }
  }
  if(input.id==='page-size'){ui.page=1;ui.size=Number(input.value);render();}
  if(input.id==='choose-all'){
    for(const record of records(ui.route).slice((ui.page-1)*ui.size,ui.page*ui.size))if(input.checked)ui.selected.add(record.id);else ui.selected.delete(record.id);
    render();
  }
  if(input.dataset.select){
    if(input.checked)ui.selected.add(input.dataset.select);else ui.selected.delete(input.dataset.select);
    render();
  }
});
$('overlay').addEventListener('click',closeDrawer);
searchBox().addEventListener('input',search);
$('search-scope').innerHTML += navigation.filter(([id])=>forms[id]).map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
$('search-scope').addEventListener('change',search);
document.addEventListener('input',(event)=>{
  if(event.target.id==='user-search'){
    const query=event.target.value.toLowerCase();
    $('user-grid').innerHTML=grid('users',data.users.filter((u)=>`${u.name} ${u.email}`.toLowerCase().includes(query)));
  }
});
async function readXlsx(file){const buf=new Uint8Array(await file.arrayBuffer()),dv=new DataView(buf.buffer),dec=new TextDecoder();let eocd=-1;for(let i=buf.length-22;i>=Math.max(0,buf.length-70000);i--){if(dv.getUint32(i,true)===0x06054b50){eocd=i;break;}}if(eocd<0)throw new Error('zip');const entries={};let p=dv.getUint32(eocd+16,true);const count=dv.getUint16(eocd+10,true);for(let n=0;n<count;n++){if(dv.getUint32(p,true)!==0x02014b50)break;const method=dv.getUint16(p+10,true),size=dv.getUint32(p+20,true),nameLen=dv.getUint16(p+28,true),extraLen=dv.getUint16(p+30,true),commentLen=dv.getUint16(p+32,true),local=dv.getUint32(p+42,true);entries[dec.decode(buf.subarray(p+46,p+46+nameLen))]={method,size,local};p+=46+nameLen+extraLen+commentLen;}const read=async(name)=>{const e=entries[name];if(!e)return '';const startAt=e.local+30+dv.getUint16(e.local+26,true)+dv.getUint16(e.local+28,true),bytes=buf.slice(startAt,startAt+e.size);if(e.method===0)return dec.decode(bytes);return await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();};const xml=(text)=>new DOMParser().parseFromString(text,'application/xml');const tags=(node,tag)=>[...node.getElementsByTagNameNS('*',tag)];const shared=tags(xml(await read('xl/sharedStrings.xml')),'si').map((si)=>tags(si,'t').map((t)=>t.textContent).join(''));let sheet='xl/worksheets/sheet1.xml';try{const first=tags(xml(await read('xl/workbook.xml')),'sheet')[0];const rid=first?.getAttribute('r:id')??first?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');const rel=tags(xml(await read('xl/_rels/workbook.xml.rels')),'Relationship').find((r)=>r.getAttribute('Id')===rid);if(rel){const target=rel.getAttribute('Target').replace(/^\//,'');sheet=target.startsWith('xl/')?target:'xl/'+target;}}catch{}const rows=[];for(const row of tags(xml(await read(sheet)),'row')){const values=[];let next=0;for(const c of tags(row,'c')){const ref=(c.getAttribute('r')||'').replace(/\d+/g,'');const col=ref?[...ref].reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0)-1:next;next=col+1;const type=c.getAttribute('t'),v=tags(c,'v')[0]?.textContent??'';values[col]=type==='s'?shared[Number(v)]??'':type==='inlineStr'?tags(c,'t').map((t)=>t.textContent).join(''):type==='b'?(v==='1'?'TRUE':'FALSE'):v;}rows.push(Array.from(values,(v)=>v??''));}return rows;}
$('import-file').addEventListener('change',async(event)=>{const file=event.target.files[0],module=fileModule;event.target.value='';if(!file)return;if(/\.xls$/i.test(file.name)){notify('Old .xls files are not supported. In Excel choose File → Save As → Excel Workbook (.xlsx) or CSV, then import again.');return;}try{const source=/\.xlsx$/i.test(file.name)?await readXlsx(file):csvRows((await file.text()).replace(/^\uFEFF/,''));const [headers=[],...rows]=source;const config=forms[module];const columns=[...config.fields,...cols(module),...(['leads','contacts','companies'].includes(module)?addressFields:[])];const aliases={'name':'__full','full name':'__full','lead name':'__full','contact name':'__full','customer name':'__full','student name':'__full','mobile':'phone','mobile number':'phone','mobile no':'phone','phone number':'phone','phone no':'phone','contact number':'phone','whatsapp':'phone','whatsapp number':'phone','email address':'email','e-mail':'email','email id':'email','mail':'email','company name':'company','organization':'company','organisation':'company','institution':'company','account name':'company','source':'source','status':'status','owner':'owner','city name':'city','pincode':'zip','pin code':'zip','zip':'zip','notes':'description','note':'description','remarks':'description'};const simple=(text)=>String(text??'').trim().toLowerCase().replace(/[_\s]+/g,' ');const keys=headers.map((header)=>{const h=simple(header);const hit=columns.find(([label,key])=>simple(label)===h||simple(key)===h)?.[1];if(hit)return hit;const alias=aliases[h];if(alias==='__full')return ['leads','contacts'].includes(module)?'__full':'name';if(alias==='company'&&module==='companies')return 'name';return alias&&(alias==='owner'||columns.some(([,key])=>key===alias))?alias:'';});if(!keys.some(Boolean)){notify(`No matching columns. Use headings such as: ${columns.slice(0,6).map(([label])=>label).join(', ')}.`);return;}const imported=rows.filter((row)=>row.some((v)=>String(v).trim())).map((row)=>{const record={id:crypto.randomUUID()};keys.forEach((key,i)=>{const value=String(row[i]??'').trim();if(!key||!value)return;if(key==='__full'){const parts=value.split(/\s+/);record.last=record.last||parts.pop();record.first=record.first||parts.join(' ');}else record[key]=value;});return record;}).filter((r)=>name(module,r).trim());if(cloud.saving){notify('Wait for the current save to finish, then import again.');return;}if(!imported.length){notify('No records with a name were found in the file.');return;}for(const record of imported){record.owner||=defaultOwner();record.createdAt=new Date().toISOString();if(module==='leads'){if(record.status?.toLowerCase()==='converted')record.status='';record.company||='Not specified';}if(module==='deals'){record.pipeline||=ui.pipeline;record.stage||=stagesFor(record.pipeline)[0];}if(module==='activities')record.type||='Tasks';applyScoring(module,record);data[module].push(record);}if(await save()){render();notify(`${imported.length} record${imported.length===1?'':'s'} imported`);}}catch{notify('The file could not be imported. Save it as .xlsx or .csv and try again.');}});
$('import-file').accept='.csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
document.addEventListener('keydown',(event)=>{
  if (cloud.saving) return;
  if(event.key==='Escape'){closePopup();$('search-results').hidden=true;if(ui.drawer)closeDrawer();}
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();searchBox().focus();}
  if(event.key==='Tab'&&ui.drawer){
    const list=[...$('drawer').querySelectorAll('button,input,select,textarea,summary')].filter((item)=>!item.disabled&&item.getClientRects().length);
    const first=list[0], last=list.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
  }
});
document.addEventListener('dragstart',(event)=>{
  const card=event.target.closest('[data-deal]');
  if(card)event.dataTransfer.setData('text/plain',card.dataset.deal);
});
document.addEventListener('dragover',(event)=>{
  const stage=event.target.closest('[data-stage].stage');
  if(stage){event.preventDefault();stage.classList.add('drop');}
});
document.addEventListener('dragleave',(event)=>{
  const stage=event.target.closest('[data-stage].stage');
  if(stage&&!stage.contains(event.relatedTarget))stage.classList.remove('drop');
});
document.addEventListener('drop',async (event)=>{
  const stage=event.target.closest('[data-stage].stage');
  if(!stage)return;
  event.preventDefault();
  const record=data.deals.find((r)=>r.id===event.dataTransfer.getData('text/plain'));
  if(record&&!cloud.saving){
    record.stage=stage.dataset.stage;
    if(await save()){render();notify('Deal moved');}
  }
});
window.addEventListener('hashchange',route);
document.documentElement.classList.toggle('dark',localStorage.getItem('bigin-theme')==='dark'||(!shared&&localStorage.getItem('bigin-theme')===null&&Boolean(data.preferences.dark)));
if (shared) {
  window.addEventListener('focus',refreshWorkspace);
  document.addEventListener('visibilitychange',refreshWorkspace);
  setInterval(refreshWorkspace,15_000);
}
if (demo) {
  syncStatus('Demo · this tab only');
  $('exit-demo').hidden=false;
}
setInterval(updateNotificationBadge,60_000);
route();
