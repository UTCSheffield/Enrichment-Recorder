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
            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.error || 'The backup download failed. Please try again.');
            }
            const url = URL.createObjectURL(await response.blob());
            const link = document.createElement('a');
            link.href = url;
            link.download = /filename="([^"]+)"/.exec(response.headers.get('Content-Disposition') || '')?.[1] || 'enrichment-backup.json';
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 60000);
            status.textContent = 'Complete backup downloaded.';
        } catch (error) {
            status.textContent = error.message || 'The download failed. Please try again.';
        } finally {
            submit.disabled = false;
        }
    });
})();
