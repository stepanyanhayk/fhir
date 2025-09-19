// FHIR Data Query Tool - JavaScript
class FHIRQueryTool {
    constructor() {
        this.currentView = 'json';
        this.currentData = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadSavedSettings();
    }

    bindEvents() {
        // Search button
        document.getElementById('searchBtn').addEventListener('click', () => {
            this.searchResources();
        });

        // Get by ID button
        document.getElementById('getByIdBtn').addEventListener('click', () => {
            this.getResourceById();
        });

        // Clear button
        document.getElementById('clearBtn').addEventListener('click', () => {
            this.clearResults();
        });

        // View toggle buttons
        document.getElementById('jsonView').addEventListener('click', () => {
            this.switchView('json');
        });

        document.getElementById('tableView').addEventListener('click', () => {
            this.switchView('table');
        });

        // Enter key support
        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const activeElement = document.activeElement;
                if (activeElement.id === 'resourceId') {
                    this.getResourceById();
                } else {
                    this.searchResources();
                }
            }
        });

        // Auto-save settings
        ['serverUrl', 'apiKey'].forEach(id => {
            document.getElementById(id).addEventListener('change', () => {
                this.saveSettings();
            });
        });
    }

    async searchResources() {
        const serverUrl = document.getElementById('serverUrl').value.trim();
        const resourceType = document.getElementById('resourceType').value;
        const searchParams = document.getElementById('searchParams').value.trim();
        const count = document.getElementById('count').value;
        const apiKey = document.getElementById('apiKey').value.trim();

        if (!serverUrl) {
            this.showError('Please enter a FHIR server URL');
            return;
        }

        this.showLoading();

        try {
            let url = `${serverUrl}/${resourceType}`;
            const params = new URLSearchParams();
            
            if (searchParams) {
                // Parse search parameters
                const searchPairs = searchParams.split('&');
                searchPairs.forEach(pair => {
                    const [key, value] = pair.split('=');
                    if (key && value) {
                        params.append(key.trim(), value.trim());
                    }
                });
            }
            
            params.append('_count', count);
            
            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            const response = await this.makeRequest(url, apiKey);
            this.displayResults(response, `Found ${response.total || response.entry?.length || 0} results`);
        } catch (error) {
            this.showError(`Search failed: ${error.message}`);
        }
    }

    async getResourceById() {
        const serverUrl = document.getElementById('serverUrl').value.trim();
        const resourceType = document.getElementById('resourceType').value;
        const resourceId = document.getElementById('resourceId').value.trim();
        const apiKey = document.getElementById('apiKey').value.trim();

        if (!serverUrl) {
            this.showError('Please enter a FHIR server URL');
            return;
        }

        if (!resourceId) {
            this.showError('Please enter a resource ID');
            return;
        }

        this.showLoading();

        try {
            const url = `${serverUrl}/${resourceType}/${resourceId}`;
            const response = await this.makeRequest(url, apiKey);
            this.displayResults(response, `Resource ${resourceType}/${resourceId}`);
        } catch (error) {
            this.showError(`Get by ID failed: ${error.message}`);
        }
    }

    async makeRequest(url, apiKey) {
        const headers = {
            'Accept': 'application/fhir+json',
            'Content-Type': 'application/fhir+json'
        };

        if (apiKey) {
            headers['Authorization'] = `Bearer ${apiKey}`;
        }

        const response = await fetch(url, {
            method: 'GET',
            headers: headers
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP ${response.status}: ${errorText}`);
        }

        return await response.json();
    }

    displayResults(data, title) {
        this.currentData = data;
        document.getElementById('resultCount').textContent = title;
        
        const resultsContainer = document.getElementById('results');
        
        if (this.currentView === 'json') {
            resultsContainer.innerHTML = `<div class="json-view">${JSON.stringify(data, null, 2)}</div>`;
        } else {
            resultsContainer.innerHTML = this.createTableView(data);
        }

        this.hideError();
    }

    createTableView(data) {
        if (!data) return '<div class="no-results">No data to display</div>';

        // Handle Bundle response
        if (data.resourceType === 'Bundle' && data.entry) {
            return this.createBundleTable(data);
        }

        // Handle single resource
        if (data.resourceType) {
            return this.createSingleResourceTable(data);
        }

        return '<div class="no-results">Unable to create table view for this data</div>';
    }

    createBundleTable(bundle) {
        if (!bundle.entry || bundle.entry.length === 0) {
            return '<div class="no-results">No entries found in bundle</div>';
        }

        const firstEntry = bundle.entry[0];
        const resource = firstEntry.resource;
        
        if (!resource) {
            return '<div class="no-results">No resource data in entries</div>';
        }

        // Get common fields for table headers
        const headers = this.getResourceHeaders(resource);
        
        let tableHTML = '<table class="table-view"><thead><tr>';
        headers.forEach(header => {
            tableHTML += `<th>${header}</th>`;
        });
        tableHTML += '</tr></thead><tbody>';

        bundle.entry.forEach(entry => {
            if (entry.resource) {
                tableHTML += '<tr>';
                headers.forEach(header => {
                    const value = this.getResourceFieldValue(entry.resource, header);
                    tableHTML += `<td>${this.escapeHtml(value)}</td>`;
                });
                tableHTML += '</tr>';
            }
        });

        tableHTML += '</tbody></table>';
        return tableHTML;
    }

    createSingleResourceTable(resource) {
        const headers = this.getResourceHeaders(resource);
        
        let tableHTML = '<table class="table-view"><tbody>';
        
        headers.forEach(header => {
            const value = this.getResourceFieldValue(resource, header);
            tableHTML += `
                <tr>
                    <th style="width: 200px;">${header}</th>
                    <td>${this.escapeHtml(value)}</td>
                </tr>
            `;
        });
        
        tableHTML += '</tbody></table>';
        return tableHTML;
    }

    getResourceHeaders(resource) {
        const commonHeaders = ['ID', 'Resource Type'];
        const specificHeaders = [];

        switch (resource.resourceType) {
            case 'Patient':
                specificHeaders.push('Name', 'Gender', 'Birth Date', 'Identifier');
                break;
            case 'Observation':
                specificHeaders.push('Status', 'Code', 'Value', 'Date', 'Subject');
                break;
            case 'Condition':
                specificHeaders.push('Status', 'Code', 'Subject', 'Onset Date');
                break;
            case 'Medication':
                specificHeaders.push('Name', 'Code', 'Status');
                break;
            case 'Encounter':
                specificHeaders.push('Status', 'Class', 'Subject', 'Period');
                break;
            case 'Practitioner':
                specificHeaders.push('Name', 'Identifier', 'Active');
                break;
            case 'Organization':
                specificHeaders.push('Name', 'Identifier', 'Active');
                break;
            case 'DiagnosticReport':
                specificHeaders.push('Status', 'Code', 'Subject', 'Effective Date');
                break;
            case 'Procedure':
                specificHeaders.push('Status', 'Code', 'Subject', 'Performed Date');
                break;
            case 'AllergyIntolerance':
                specificHeaders.push('Clinical Status', 'Code', 'Patient', 'Onset Date');
                break;
            default:
                specificHeaders.push('Status', 'Code', 'Subject');
        }

        return [...commonHeaders, ...specificHeaders];
    }

    getResourceFieldValue(resource, header) {
        switch (header) {
            case 'ID':
                return resource.id || 'N/A';
            case 'Resource Type':
                return resource.resourceType || 'N/A';
            case 'Name':
                if (resource.name) {
                    if (Array.isArray(resource.name) && resource.name.length > 0) {
                        const name = resource.name[0];
                        return `${name.given?.join(' ') || ''} ${name.family || ''}`.trim() || 'N/A';
                    }
                    return resource.name || 'N/A';
                }
                return 'N/A';
            case 'Gender':
                return resource.gender || 'N/A';
            case 'Birth Date':
                return resource.birthDate || 'N/A';
            case 'Identifier':
                if (resource.identifier && Array.isArray(resource.identifier) && resource.identifier.length > 0) {
                    return resource.identifier.map(id => `${id.system}: ${id.value}`).join(', ');
                }
                return 'N/A';
            case 'Status':
                return resource.status || 'N/A';
            case 'Code':
                if (resource.code && resource.code.coding && Array.isArray(resource.code.coding)) {
                    return resource.code.coding.map(c => `${c.system}: ${c.code} - ${c.display || ''}`).join(', ');
                }
                return resource.code?.text || 'N/A';
            case 'Value':
                if (resource.valueQuantity) {
                    return `${resource.valueQuantity.value} ${resource.valueQuantity.unit || ''}`;
                }
                if (resource.valueString) return resource.valueString;
                if (resource.valueCodeableConcept) {
                    return resource.valueCodeableConcept.coding?.[0]?.display || 'N/A';
                }
                return 'N/A';
            case 'Date':
            case 'Effective Date':
            case 'Performed Date':
            case 'Onset Date':
                return resource.effectiveDateTime || resource.performedDateTime || resource.onsetDateTime || 'N/A';
            case 'Subject':
            case 'Patient':
                if (resource.subject || resource.patient) {
                    const ref = resource.subject || resource.patient;
                    return ref.reference || ref.display || 'N/A';
                }
                return 'N/A';
            case 'Class':
                return resource.class?.code || 'N/A';
            case 'Period':
                if (resource.period) {
                    return `${resource.period.start || ''} - ${resource.period.end || ''}`;
                }
                return 'N/A';
            case 'Active':
                return resource.active !== undefined ? resource.active.toString() : 'N/A';
            case 'Clinical Status':
                return resource.clinicalStatus?.coding?.[0]?.code || 'N/A';
            default:
                return 'N/A';
        }
    }

    switchView(view) {
        this.currentView = view;
        
        // Update button states
        document.getElementById('jsonView').classList.toggle('active', view === 'json');
        document.getElementById('tableView').classList.toggle('active', view === 'table');
        
        // Re-render current data
        if (this.currentData) {
            this.displayResults(this.currentData, document.getElementById('resultCount').textContent);
        }
    }

    clearResults() {
        document.getElementById('results').innerHTML = '<div class="no-results"><p>Enter search criteria and click "Search Resources" to begin</p></div>';
        document.getElementById('resultCount').textContent = 'No results';
        this.currentData = null;
        this.hideError();
    }

    showLoading() {
        const resultsContainer = document.getElementById('results');
        resultsContainer.innerHTML = '<div class="no-results"><div class="loading"></div> Loading...</div>';
        this.hideError();
    }

    showError(message) {
        document.getElementById('errorMessage').textContent = message;
        document.getElementById('errorSection').style.display = 'block';
    }

    hideError() {
        document.getElementById('errorSection').style.display = 'none';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveSettings() {
        const settings = {
            serverUrl: document.getElementById('serverUrl').value,
            apiKey: document.getElementById('apiKey').value
        };
        localStorage.setItem('fhirQuerySettings', JSON.stringify(settings));
    }

    loadSavedSettings() {
        const saved = localStorage.getItem('fhirQuerySettings');
        if (saved) {
            try {
                const settings = JSON.parse(saved);
                document.getElementById('serverUrl').value = settings.serverUrl || '';
                document.getElementById('apiKey').value = settings.apiKey || '';
            } catch (e) {
                console.warn('Failed to load saved settings:', e);
            }
        }
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FHIRQueryTool();
});
