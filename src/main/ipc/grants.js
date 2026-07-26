const { ipcMain } = require('electron');
const { getVestedUnits } = require('../../shared/vesting-calculator');

const VALID_FREQUENCIES = ['monthly', 'quarterly', 'annual'];

function validateGrant(grant) {
    const errors = [];

    if (!grant || typeof grant !=='object') {
        return ['No grant data received.'];
    }

    if (!grant.ticker) errors.push('Ticker is required.');
    if (!grant.company_name) errors.push('Company name is required.');
    if (!grant.employer) errors.push('Employer is required.');

    if (!/^\d{4}-\d{2}-\d{2}$/.test(grant.grant_date)) {
        errors.push('Grant date must be in YYYY-MM-DD format.');
    }

    if (!Number.isFinite(grant.current_fmv) || grant.current_fmv < 0) {
        errors.push('Current share price must be zero or greater.');
    }
    
    if (!Number.isFinite(grant.grant_date_fmv) || grant.grant_date_fmv < 0) {
        errors.push('Price at grant must be zero or greater.');       
    }

    if (!Number.isInteger(grant.total_units) || grant.total_units < 1) {
        errors.push('Total units must be a whole number of at least 1.');       
    }

    if (!Number.isInteger(grant.cliff_months) || grant.cliff_months < 0) {
        errors.push('Cliff months must be a whole number, zero or greater.');       
    }

    if (!Number.isInteger(grant.vesting_duration_months) || grant.vesting_duration_months < 1) {
        errors.push('Vesting duration must be a whole number of at least 1.');       
    }

    if (grant.cliff_months > grant.vesting_duration_months) {
        errors.push('Cliff cannot be longer than the total vesting duration.');
    }

    if (!VALID_FREQUENCIES.includes(grant.vesting_frequency)) {
        errors.push('Vesting frequency must be monthly, quarterly or annual.');
    }

    return errors;
}

function registerGrantsHandlers(db) {
        const selectGrants = db.prepare(`
            SELECT grants.*, companies.current_fmv
            FROM grants
            JOIN companies ON grants.ticker = companies.ticker
        `);

        const upsertCompany = db.prepare(`
            INSERT INTO companies (ticker, name, current_fmv, last_updated)
            VALUES (@ticker, @name, @current_fmv, @last_updated)
            ON CONFLICT(ticker) DO UPDATE SET
            name = excluded.name,
            current_fmv = excluded.current_fmv,
            last_updated = excluded.last_updated
        `);

        const insertGrant = db.prepare(`
            INSERT INTO grants (
                employer, ticker, label, grant_date, total_units,
                grant_date_fmv, cliff_months, vesting_duration_months,
                vesting_frequency
            ) VALUES (
                @employer, @ticker, @label, @grant_date, @total_units,
                @grant_date_fmv, @cliff_months, @vesting_duration_months,
                @vesting_frequency
                )
            `);

        const saveGrant = db.transaction((grant) => {
            upsertCompany.run({
                ticker: grant.ticker,
                name: grant.company_name,
                current_fmv: grant.current_fmv,
                last_updated: new Date().toISOString().slice(0, 10)
            });

            const info = insertGrant.run({
                employer: grant.employer,
                ticker: grant.ticker,
                label: grant.label || null,
                grant_date: grant.grant_date,
                total_units: grant.total_units,
                grant_date_fmv: grant.grant_date_fmv,
                cliff_months: grant.cliff_months,
                vesting_duration_months: grant.vesting_duration_months,
                vesting_frequency: grant.vesting_frequency
            });

            return info.lastInsertRowid;
        });

        ipcMain.handle('grants:getAll', () => {
            const grants = selectGrants.all();

           return grants.map(g => {
            const vestedUnits = getVestedUnits(g, new Date());
            const unvestedUnits = g.total_units - vestedUnits;

            return {
                ...g,
                vestedUnits,
                unvestedUnits,
                vestedValue: vestedUnits * g.current_fmv,
                unvestedValue: unvestedUnits * g.current_fmv
            };  
        });
    });

    ipcMain.handle('grants:add', (event, grant) => {
        const errors = validateGrant(grant);

        if (errors.length > 0) {
            throw new Error(errors.join(' '));
        }
        
        const id = saveGrant(grant);

        return { id };
    });
}

module.exports = { registerGrantsHandlers };