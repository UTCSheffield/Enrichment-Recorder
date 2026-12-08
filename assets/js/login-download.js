(() => {
    const toggle = document.querySelector('#showDataDownload');
    const panel = document.querySelector('#dataDownloadPanel');
    const form = document.querySelector('#dataDownloadForm');
    const password = document.querySelector('#dataDownloadPassword');
    const status = document.querySelector('#dataDownloadStatus');
    const submit = form.querySelector('button');
    toggle.addEventListener('click', () => {
        panel.hidden = !panel.hidden;
        toggle.setAttribute('aria-expanded', String(!panel.hidden));
        if (!panel.hidden) password.focus();
        else { password.value = ''; status.textContent = ''; }
    });
    form.addEventListener('submit', async event => {
        event.preventDefault();
        submit.disabled = true;
        status.textContent = 'Preparing download…';
        const body = new URLSearchParams({password: password.value});
        password.value = '';
        try {
            const response = await fetch('/?action=download_data', {method: 'POST', body, cache: 'no-store', credentials: 'omit'});
            const data = await response.json();
            if (!response.ok || data.error) throw new Error(data.error || 'The download failed. Please try again.');
            AttendanceExport.download(data.data.map(row => ({...row, count: row.attended})), 'normal', 'Attendance_Report.csv');
            status.textContent = 'Attendance report downloaded.';
        } catch (error) {
            status.textContent = error.message || 'The download failed. Please try again.';
        } finally {
            submit.disabled = false;
        }
    });
})();
