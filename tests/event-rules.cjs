const assert=require('node:assert/strict');
const {calculate}=require('../assets/js/event-form.js');
const students=[{id:1,year_group:9},{id:2,year_group:10},{id:3,year_group:11},{id:4,year_group:9}];
const roster=(years,extras,excluded)=>calculate(students,{year_groups:years,manual_student_ids:extras,roster_exclusions:excluded}).map(s=>s.id);
assert.deepEqual(roster([9],[3],[1]),[3,4]);
assert.deepEqual(roster([], [3], []),[3]);
assert.deepEqual(roster([9],[4],[]),[1,4]);
console.log('PASS: selected years, exclusions and independent invitations');
