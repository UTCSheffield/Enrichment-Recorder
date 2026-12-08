const assert = require('node:assert/strict');
const {buildCsv} = require('../assets/js/attendance-export.js');
const rows = [
    {student_id: 2, student_name: 'Same Name', week_start: '2026-12-07', count: '2'},
    {student_id: 3, student_name: 'Same Name', week_start: '2026-11-30', count: '0'},
    {student_id: 1, student_name: 'A, "Quoted" Name', week_start: '2026-12-07', count: '1'},
    {student_id: 1, student_name: 'A, "Quoted" Name', week_start: '2026-12-07', count: '2'},
    {student_id: 1, student_name: 'A, "Quoted" Name', week_start: '2026-11-30', count: '1'}
];
const body = '"A, ""Quoted"" Name",1,3,4\n"Same Name",0,2,2\n"Same Name",0,0,0\n';
assert.equal(buildCsv(rows, 'normal'), 'Student Name,W/C 30-11-26,W/C 07-12-26,Total Sessions Attended\n' + body);
assert.equal(buildCsv(rows, 'whole_school'), buildCsv(rows, 'normal'));
assert.equal(buildCsv(rows, 'event'), 'Student Name,30-11-26,07-12-26,Total Events Attended\n' + body);
assert.equal(buildCsv([], 'normal'), 'Student Name,,Total Sessions Attended\n');
console.log('PASS: attendance CSV dates, ordering, duplicate names, quoting, totals and all existing scopes');
