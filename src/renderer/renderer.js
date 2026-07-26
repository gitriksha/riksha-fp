const form = document.getElementById('add-grant-form');
const formMessage = document.getElementById('form-message');
const grantsList = document.getElementById('grants-list');

const NUMBER_FIELDS = [
    'current_fmv',
    'total_units',
    'grant_date_fmv',
    'cliff_months',
    'vesting_duration_months'
];

function showMessage(text, type) {
    formMessage.textContent = text;
    formMessage.className = 'form-message ' + type;
}

function readForm() {
    const formData = new FormData(form);
    const grant = {};

    for (const [key, value] of formData.entries()) {
        grant[key] = value.trim();
    }

    for (const field of NUMBER_FIELDS) {
        grant[field] = Number(grant[field]);
    }

    grant.ticker = grant.ticker.toUpperCase();

    return grant;
}

async function loadGrants() {
    try {
        const grants = await window.rikshaAPI.getGrants();

        if (grants.length === 0) {
            grantsList.textContent = 'No grants yet.';
            return;
        }

        const money = new Intl.NumberFormat('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        grantsList.innerHTML = grants.map(g => `
            <div class="grant-card">
                <strong>${g.label || 'Unlabelled grant'}</strong> (${g.employer}, ${g.ticker}) <br>
                Granted ${g.grant_date}: ${g.total_units} units <br>
                Vested: ${g.vestedUnits} units ($${money.format(g.vestedValue)}) <br>
                Unvested: ${g.unvestedUnits} units ($${money.format(g.unvestedValue)}) <br>
                Grant price: $${money.format(g.grant_date_fmv)} <br>
                Current price: $${money.format(g.current_fmv)} <br>
                Change since grant: ${g.current_fmv >= g.grant_date_fmv ? '+' : ''}${((g.current_fmv / g.grant_date_fmv - 1) * 100).toFixed(1)}% 
            </div>
        `).join('');
    } catch (err) {
        console.error(err);
        grantsList.textContent = 'Error loading grants: ' + err.message;
    }
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitButton = form.querySelector('button[type="submit"]');

    submitButton.disabled = true;
    showMessage('Saving...', '');

    try {
        await window.rikshaAPI.addGrant(readForm());

        form.reset();
        showMessage('Grant saved.', 'success');
        await loadGrants();
    } catch (err) {
        console.error(err);
        showMessage('Could not save: ' + err.message, 'error');

    } finally {
        submitButton.disabled = false;
    }
});

loadGrants();