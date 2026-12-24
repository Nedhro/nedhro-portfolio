const menu = document.querySelector('.mobile-menu');
const nav = document.querySelector('.header nav');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  menu.setAttribute('aria-expanded','false'); menu.setAttribute('aria-label','Open navigation'); nav.classList.remove('open');
}));
document.addEventListener('keydown', e => { if(e.key==='Escape' && nav.classList.contains('open')){menu.click();menu.focus();}});
const filters=document.querySelectorAll('.filter');
const cards=document.querySelectorAll('.project-card');
filters.forEach(filter => filter.addEventListener('click',() => {
  const category=filter.dataset.filter;
  filters.forEach(item=>{const active=item===filter;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});
  cards.forEach(card=>card.hidden=category!=='all'&&!card.dataset.categories.split(' ').includes(category));
}));
const projects={
 hsms:{category:'HEALTHCARE · SKH PROJECT',title:'HSMS — SKH',summary:'A multi-tenant hospital platform bringing clinical care, diagnostics, operations, administration and finance into a unified digital environment.',details:[['Challenge','Support everyday hospital work while replacing fragmented and legacy software without losing essential historical information.'],['Architecture','Java and Spring-based services, event-driven communication, modern web interfaces, and role-aware, hospital-scoped access.'],['Workflow focus','Patient registration, appointments, OPD and IPD, laboratory, radiology, pharmacy, inventory, billing and accounting.'],['Interoperability','Healthcare information standards such as HL7, FHIR and DICOM, alongside laboratory analyzer and PACS integration.'],['Real-world implementation','The SKH hospital automation effort included migration of legacy records and a transition to a modern production system.']]},
 has:{category:'HEALTHCARE · 18 MIS (DGHS)',title:'HAS — 18 MIS (DGHS)',summary:'Hospital Automation System (HAS), for the 18 MIS initiative of the Directorate General of Health Services in Bangladesh.',details:[['Architecture','A multi-tenant architecture with organization-level administration and hospital-scoped clinical and operational data.'],['Scope','Hospital automation with connected clinical, administrative and operational workflows designed around real-world hospital needs.'],['Interoperability','FHIR-aligned integration and interoperability with existing health information systems, identity services and healthcare workflows.'],['Design priorities','User-friendly interfaces, efficient operations, access control, scalable service architecture and support for integration with legacy systems.']]},
 flux:{category:'PRODUCT INITIATIVE · HEALTHCARE',title:'FluxMedix',summary:'A hospital ERP product initiative built around integrated care, administration and enterprise operations.',details:[['Vision','Bring essential hospital functions together, from patient care and diagnostics to inventory, finance and administration.'],['Experience','Distinct workspaces for care teams, administrators, patients and clinical template management.'],['Architecture focus','Multi-tenancy, standards-based interoperability, secure access, and flexible deployment.']],link:'https://fluxmedix.com'},
 keen:{category:'PRODUCT INITIATIVE · APPLIED AI',title:'Keenmi',summary:'An intelligent software assistant envisioned as a hands-on companion for everyday workflows — not merely a chatbot.',details:[['Vision','Understand natural-language and voice commands, whether a user needs to complete a task, learn a system, or automate repetitive work.'],['Experience','Role-aware, multilingual interaction with applications through safe, contextual assistance.'],['Design goal','Help people accomplish tasks more easily while preserving their control over important decisions.']],link:'https://keenmi.com'},
 bridge:{category:'PRODUCT CONCEPT · HEALTHCARE AI',title:'HealthBridge AI',summary:'Connect any healthcare system to any other healthcare system through AI-assisted interoperability.',details:[['Problem','Health systems often represent the same clinical information using different structures, terminologies and interfaces.'],['Concept','Learn schemas, API contracts, FHIR profiles, terminology and sample payloads to propose mappings and transformations.'],['Design goal','Support adapters, validation, tests and integration monitoring with human-reviewed, traceable outputs.']]},
 mandate:{category:'PRODUCT CONCEPT · HUMAN DELEGATION',title:'MandateOS',summary:'A human delegation infrastructure concept for expressing who is authorized to act on another person’s behalf.',details:[['Problem','Identity and roles do not fully describe what a person has permitted someone else or an AI agent to do for them.'],['Concept','Model delegated authority, scope, purpose, conditions, expiry, revocation and auditability.'],['Design goal','Support accountable, understandable authorization across emerging human-agent and digital service workflows.']]},
 policy:{category:'PRODUCT CONCEPT · EXECUTABLE COMPLIANCE',title:'Policy2Flow',summary:'A concept for turning complex policy and regulatory documents into traceable, actionable software implementation plans.',details:[['Problem','Requirements in policy documents, contracts and standards often need significant interpretation before engineering teams can implement them.'],['Concept','Transform policy into requirement graphs, domain rules, API and data changes, authorization, workflows, validations and tests.'],['Design goal','Maintain traceability from source requirements to implementation and compliance evidence.']]},
 edyrin:{category:'PRODUCT INITIATIVE · EDUCATION',title:'Edyrin — The Education Operating System',summary:'A modular education platform intended for schools, colleges, madrasas and universities.',details:[['Academic operations','Student and teacher management, admission, classes, attendance, examination, results and academic administration.'],['Institutional operations','Library, HR, payroll, accounting, inventory and administrative management.'],['Design focus','A modular architecture that supports institutions of different sizes and provides clear workflows for administrators and academic teams.']]},
 bizzlo:{category:'PRODUCT INITIATIVE · SME ERP',title:'Bizzlo',summary:'A multi-tenant enterprise resource planning initiative for small and medium businesses.',details:[['Business operations','Inventory, sales, purchasing, accounting, CRM, payroll and point of sale.'],['Product architecture','Modern modular software foundations, tenant-aware access and a unified application experience.'],['Design focus','Flexible business workflows, configurable subscriptions and scalable foundations for growing organizations.']]}
};
const dialog=document.querySelector('#project-dialog');
const close=dialog.querySelector('.close-dialog');
let trigger=null;
document.querySelectorAll('[data-project]').forEach(button=>button.addEventListener('click',()=>{
 const project=projects[button.dataset.project]; if(!project)return;
 trigger=button;
 dialog.querySelector('#dialog-category').textContent=project.category;
 dialog.querySelector('#dialog-title').textContent=project.title;
 dialog.querySelector('#dialog-summary').textContent=project.summary;
 const details=dialog.querySelector('#dialog-details');
 details.replaceChildren();
 project.details.forEach(([title,body])=>{const section=document.createElement('div');const h=document.createElement('h3');h.textContent=title;const p=document.createElement('p');p.textContent=body;section.append(h,p);details.append(section);});
 const link=dialog.querySelector('#dialog-link');link.hidden=!project.link;
 if(project.link)link.href=project.link;else link.removeAttribute('href');
 dialog.showModal();document.body.classList.add('modal-open');close.focus();
}));
close.addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');if(trigger)trigger.focus()});
document.querySelector('#year').textContent=String(new Date().getFullYear());
if('IntersectionObserver' in window){
 const links=[...nav.querySelectorAll('a')];
 const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){links.forEach(a=>a.classList.toggle('active',a.hash==='#'+entry.target.id));}});},{rootMargin:'-20% 0px -55% 0px'});
 ['work','experience','expertise','about','connect'].forEach(id=>observer.observe(document.getElementById(id)));
}
