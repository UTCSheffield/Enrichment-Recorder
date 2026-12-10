/* Event roster rules. Selections use student IDs; labels are always rendered as text. */
(function(root) {
    const arrays = ['year_groups','manual_student_ids','roster_exclusions'];
    function calculate(students, rules) {
        return students.filter(s => (rules.year_groups.includes(Number(s.year_group)) || rules.manual_student_ids.includes(Number(s.id))) && !rules.roster_exclusions.includes(Number(s.id)));
    }
    function mount(container) {
        let students = [], rules = {}, event = null;
        const element = (tag, text, className) => { const el=document.createElement(tag); if(text) el.textContent=text; if(className) el.className=className; return el; };
        const dateGroup=element('div',null,'form-group');
        const label=element('label','Date'); label.htmlFor='eventDate';
        const date=element('input'); date.type='text'; date.id='eventDate'; date.placeholder='Select date'; dateGroup.append(label,date);
        const calendar = root.flatpickr ? root.flatpickr(date, {dateFormat:'Y-m-d', altInput:true, altFormat:'F j, Y', disableMobile:true, locale:{firstDayOfWeek:1}, onChange:render}) : null;
        if (!calendar) date.type='date';
        else { calendar.altInput.id='eventDateDisplay'; label.htmlFor='eventDateDisplay'; }
        const notice=element('p',null,'form-help'); notice.setAttribute('role','status');
        const eligibleGroup=element('fieldset',null,'year-options form-group'); eligibleGroup.append(element('legend','Year groups'));
        const eligibleOptions=element('div',null,'year-checkboxes'); eligibleGroup.append(eligibleOptions);
        container.append(dateGroup,eligibleGroup);
        const sections={};
        for(const [field,title] of [['roster_exclusions','Exclude from selected years'],['manual_student_ids','Include individual students']]) {
            const section=element('div',null,'form-group');
            const heading=element('label',title); heading.htmlFor=`event_${field}_search`;
            const tags=element('div',null,'tags-input-container'); tags.id=`event_${field}_tags`;
            const add=element('button',null,'btn-tag-add');add.innerHTML=document.querySelector('#addStudentTagBtn').innerHTML;add.type='button';add.id=`event_${field}_add`;add.setAttribute('aria-expanded','false');
            const dropdown=element('div',null,'student-picker-dropdown');dropdown.hidden=true;dropdown.id=`event_${field}_picker`;add.setAttribute('aria-controls',dropdown.id);
            const search=element('input');search.type='text';search.id=heading.htmlFor;search.placeholder='Search students...';search.autocomplete='off';
            const results=element('div',null,'student-picker-list');
            dropdown.append(search,results);section.append(heading,tags,dropdown);container.append(section);
            sections[field]={tags,search,results,add,dropdown};
            sections[field].popover=root.StudentPicker.attach(dropdown,add,()=>renderPicker(field));
            if(field==='manual_student_ids')section.append(element('p','Students in the selected year groups are added automatically. You can also add individual students from any year group.','form-help'));
            search.addEventListener('input',()=>renderPicker(field));
            search.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closePickers();add.focus();}});
        }
        container.append(notice);
        function closePickers(){Object.values(sections).forEach(s=>s.popover.close());}
        function yearCheckbox(year,checked,change) {
            const label=element('label');const checkbox=element('input');checkbox.type='checkbox';checkbox.value=year;checkbox.checked=checked;
            checkbox.addEventListener('change',()=>change(checkbox.checked));label.append(checkbox,document.createTextNode(`Year ${year}`));return label;
        }
        function prune() {
            let removed=0;
            const ids=new Set(students.filter(s=>rules.year_groups.includes(Number(s.year_group))).map(s=>Number(s.id)));
            const kept=rules.roster_exclusions.filter(id=>ids.has(id));
            removed=rules.roster_exclusions.length-kept.length;rules.roster_exclusions=kept;
            notice.textContent=removed ? `${removed} incompatible selection${removed===1?' was':'s were'} removed because the event roster changed.` : '';
        }
        function renderPicker(field) {
            const {search,results}=sections[field];results.replaceChildren();
            const candidates=students.filter(s=>!rules[field].includes(Number(s.id)) &&
                (field!=='roster_exclusions' || rules.year_groups.includes(Number(s.year_group))) &&
                s.name.toLowerCase().includes(search.value.toLowerCase()));
            candidates.forEach(s=>{
                const button=element('button',s.name,'picker-item');button.type='button';
                button.addEventListener('click',()=>{
                    const id=Number(s.id);rules[field].push(id);
                    const opposite=field==='manual_student_ids'?'roster_exclusions':'manual_student_ids';
                    rules[opposite]=rules[opposite].filter(x=>x!==id);
                    search.value='';render();
                });results.append(button);
            });
            if(!candidates.length)results.append(element('div','No students found','picker-empty'));
        }
        function render() {
            eligibleOptions.replaceChildren();
            [9,10,11,12,13].forEach(year=>eligibleOptions.append(yearCheckbox(year,rules.year_groups.includes(year),checked=>{
                rules.year_groups=checked?[...rules.year_groups,year]:rules.year_groups.filter(y=>y!==year);prune();render();
            })));
            closePickers();
            for(const field of arrays.slice(1)) {
                const {tags,add}=sections[field];tags.replaceChildren();
                rules[field].forEach(id=>{
                    const student=students.find(s=>Number(s.id)===id) || event?.participants?.find(s=>Number(s.id)===id);
                    const chip=element('div',null,'tag-chip');chip.append(element('span',student?.name || `Student #${id}`));
                    {
                        const remove=element('button','×','tag-remove');remove.type='button';remove.setAttribute('aria-label',`Remove ${student?.name || id}`);
                        remove.addEventListener('click',()=>{rules[field]=rules[field].filter(x=>x!==id);prune();render();});chip.append(remove);
                    }
                    tags.append(chip);
                });
                tags.append(add);
            }
        }

        return {
            set(activity,directory){event=activity;students=directory;rules=Object.fromEntries(arrays.map(field=>[field,[...(activity?.[field]||[])].map(Number)]));date.value=activity?.event_date||'';if(calendar)calendar.setDate(date.value,false);notice.textContent='';Object.values(sections).forEach(s=>s.search.value='');render();},
            get(){return {event_date:date.value,...Object.fromEntries(arrays.map(field=>[field,rules[field].join(',')]))};},
            setRequired(required){date.required=required;if(calendar?.altInput)calendar.altInput.required=required;}
        };
    }
    if(typeof module!=='undefined')module.exports={calculate};else root.EventForm={mount,calculate};
})(typeof window!=='undefined'?window:globalThis);
