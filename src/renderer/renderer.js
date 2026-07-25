async function loadGrants() {
    const container = document.getElementById('grants-list');
    try {
        const grants = await window.rikshaAPI.getGrants();

        if (grants.length === 0) {
        container.textContent = 'No grants yet.';
        return;
    }

    container.innerHTML = grants.map(g => `
        <div>
            <strong>${g.label}</strong> (${g.employer}, ${g.ticker}) <br>
            Granted ${g.grant_date}: ${g.total_units} units <br>
            Vested: ${g.vestedUnits} units ($${g.vestedValue.toFixed(2)}) <br>
            Unvested: ${g.unvestedUnits} units ($${g.unvestedValue.toFixed(2)})
        </div>
    `).join('');
    
    } catch (err) {
    container.textContent = 'Error loading grants: ' + err.message;
    console.error(err);
    }
}

loadGrants();