const { ipcMain } = require('electron');
const { getVestedUnits } = require('../../shared/vesting-calculator');

function registerGrantsHandlers(db) {
    ipcMain.handle('grants:getAll', () => {
        const grants = db.prepare(`
            SELECT grants.*, companies.current_fmv
            FROM grants
            JOIN companies ON grants.ticker = companies.ticker
            `).all();

        const result = grants.map(g => {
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
}

module.exports = { registerGrantsHandlers };