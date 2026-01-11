import { customSystemPack } from '../systems/vagabond.js';
const defaultSystemConfig = customSystemPack.config;

function escapeCsvCell(cell) {
    if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
        return `"${cell.replace(/"/g, '""')}"`;
    }
    return cell;
}

export function jsonToCsv(items) {
    if (!items || items.length === 0) return '';
    
    const headers = Object.keys(items[0]);
    const headerRow = headers.map(escapeCsvCell).join(',');

    const itemRows = items.map(item => {
        return headers.map(header => {
            return escapeCsvCell(String(item[header]));
        }).join(',');
    });

    return [headerRow, ...itemRows].join('\n');
}

export function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

export function csvToJson(csvString) {
    const lines = csvString.split('\n');
    const headers = lines[0].split(',');
    const json = [];
    for (let i = 1; i < lines.length; i++) {
        if (!lines[i]) continue;
        const obj = {};
        const currentline = lines[i].split(',');
        for (let j = 0; j < headers.length; j++) {
            obj[headers[j]] = currentline[j];
        }
        json.push(obj);
    }
    return json;
}

export function exportFullConfig(config) {
    let rows = [];
    // Convert all arrays (attributes, skills, etc.) into flat rows with a 'type'
    Object.keys(config).forEach(key => {
        if (Array.isArray(config[key])) {
            config[key].forEach(item => {
                rows.push({ type: key, ...item });
            });
        }
    });
    // Add simple settings
    rows.push({ type: 'setting', id: 'hasModifiers', value: config.hasModifiers });
    // ... add other simple settings and nested objects like exchange rates

    const csvContent = jsonToCsv(rows);
    downloadFile('full_config.csv', csvContent, 'text/csv;charset=utf-8;');
}

export function importFullConfig(csvString) {
    const rows = csvToJson(csvString);
    const newConfig = { ...defaultSystemConfig }; // Start with a fresh default

    // Reconstruct the nested object from the flat CSV rows
    rows.forEach(row => {
        const type = row.type;
        if (type === 'setting') {
            newConfig[row.id] = (row.value === 'true'); // Convert string back to boolean
        } else {
            if (!newConfig[type]) newConfig[type] = [];
            const { type: removedType, ...item } = row; // Remove the 'type' property
            newConfig[type].push(item);
        }
    });
    return newConfig;
}