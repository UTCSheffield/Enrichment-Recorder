(function(root) {
    function buildCsv(rawData, scope) {
        const weeks = [...new Set(rawData.map(row => row.week_start))].sort();
        const attendance = Object.create(null);
        rawData.forEach(row => {
            const key = row.student_id ?? row.student_name;
            const student = attendance[key] ||= {name: row.student_name, weeks: {}, total: 0};
            const count = parseInt(row.count);
            student.weeks[row.week_start] = (student.weeks[row.week_start] || 0) + count;
            student.total += count;
        });
        const date = iso => {
            if (!iso) return '';
            const [year, month, day] = iso.split('-');
            return `${day}-${month}-${year.slice(2)}`;
        };
        let csv = 'Student Name,' + weeks.map(week => `${scope === 'event' ? '' : 'W/C '}${date(week)}`).join(',') + `,Total ${scope === 'event' ? 'Events' : 'Sessions'} Attended\n`;
        Object.keys(attendance).sort((a, b) => attendance[a].name.localeCompare(attendance[b].name)).forEach(key => {
            const student = attendance[key];
            csv += `"${student.name.replaceAll('"', '""')}",${weeks.map(week => student.weeks[week] || 0).join(',')},${student.total}\n`;
        });
        return csv;
    }
    function download(rawData, scope, filename) {
        const url = URL.createObjectURL(new Blob([buildCsv(rawData, scope)], {type: 'text/csv'}));
        const link = document.createElement('a');
        link.href = url;
        link.download = `${scope === 'whole_school' ? 'archived_whole_school' : scope}_${filename}`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    if (typeof module !== 'undefined') module.exports = {buildCsv};
    else root.AttendanceExport = {buildCsv, download};
})(typeof window !== 'undefined' ? window : globalThis);
