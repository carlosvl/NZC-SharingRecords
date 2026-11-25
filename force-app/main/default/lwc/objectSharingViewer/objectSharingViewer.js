import { LightningElement } from 'lwc';
import getSharingInfo from '@salesforce/apex/ObjectSharingController.getSharingInfo';
import addShareApex from '@salesforce/apex/ObjectSharingController.addShare';
import updateShareApex from '@salesforce/apex/ObjectSharingController.updateShare';
import removeShareApex from '@salesforce/apex/ObjectSharingController.removeShare';
import AddShareModal from 'c/addShareModal';
import EditShareModal from 'c/editShareModal';
import RemoveShareModal from 'c/removeShareModal';

const OBJECTS = [
    { apiName: 'StnryAssetEnvrSrc', label: 'Stationary Asset Environmental Source' },
    { apiName: 'VehicleAssetEmssnSrc', label: 'Vehicle Asset Emissions Source' },
    { apiName: 'Scope3EmssnSrc', label: 'Scope 3 Emissions Source' },
];

// Only manually-created shares can be edited or removed; owner/rule/team shares are system-managed.
function getRowActions(row, doneCallback) {
    doneCallback(
        row.rowCause === 'Manual'
            ? [{ label: 'Edit', name: 'edit' }, { label: 'Remove', name: 'remove' }]
            : [],
    );
}

const FILTER_FIELDS = ['parentName', 'userOrGroupName', 'accessLevel', 'rowCause'];

const COLUMNS = [
    { label: 'Record', fieldName: 'parentUrl', type: 'url', typeAttributes: { label: { fieldName: 'parentName' }, target: '_blank' } },
    { label: 'Shared With', fieldName: 'userOrGroupName' },
    { label: 'Access Level', fieldName: 'accessLevel' },
    { label: 'Row Cause', fieldName: 'rowCause' },
    {
        label: 'Last Modified',
        fieldName: 'lastModifiedDate',
        type: 'date',
        typeAttributes: { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' },
    },
    { type: 'action', typeAttributes: { rowActions: getRowActions } },
];

const USER_COLUMNS = [
    { label: 'Shared With', fieldName: 'userOrGroupName' },
    { label: 'Object', fieldName: 'objectLabel' },
    COLUMNS[0],
    COLUMNS[2],
    COLUMNS[3],
    COLUMNS[4],
    COLUMNS[5],
];
const USER_FILTER_FIELDS = ['userOrGroupName', 'objectLabel', ...FILTER_FIELDS];

export default class ObjectSharingViewer extends LightningElement {
    columns = COLUMNS;
    userColumns = USER_COLUMNS;
    usersFilter = '';
    notice = null;
    sections = OBJECTS.map((o) => ({ ...o, loading: true, error: '', data: null, filter: '' }));

    connectedCallback() {
        OBJECTS.forEach((o) => this.load(o.apiName));
    }

    async load(apiName) {
        this.patch(apiName, { loading: true, error: '' });
        try {
            const data = await getSharingInfo({ objectApiName: apiName });
            // Apex returns ids; the datatable link needs a url.
            data.shares = data.shares.map((r) => ({ ...r, parentUrl: `/${r.parentId}` }));
            this.patch(apiName, { loading: false, data });
        } catch (e) {
            this.patch(apiName, { loading: false, error: e?.body?.message || e?.message || 'Unable to load sharing data.' });
        }
    }

    patch(apiName, changes) {
        this.sections = this.sections.map((s) => (s.apiName === apiName ? { ...s, ...changes } : s));
    }

    // Template can't evaluate expressions, so derive view flags here.
    get tabs() {
        return this.sections.map((s) => {
            const all = s.data?.shares ?? [];
            const q = s.filter.trim().toLowerCase();
            const shares = q ? all.filter((r) => FILTER_FIELDS.some((f) => String(r[f] ?? '').toLowerCase().includes(q))) : all;
            return {
                ...s,
                internal: s.data?.internalSharingModel,
                external: s.data?.externalSharingModel,
                shares,
                showContent: !s.loading && !s.error && !!s.data,
                isEmpty: !all.length,
                noMatch: !!all.length && !shares.length,
                hasRows: !!shares.length,
            };
        });
    }

    // Users tab: only covers the up-to-200 most recent shares per object, since it reuses the loaded data.
    get users() {
        const rows = this.sections
            .flatMap((s) => (s.data?.shares ?? []).map((r) => ({ ...r, objectApiName: s.apiName, objectLabel: s.label })))
            .sort((a, b) => a.userOrGroupName.localeCompare(b.userOrGroupName) || a.parentName.localeCompare(b.parentName));
        const q = this.usersFilter.trim().toLowerCase();
        const shown = q ? rows.filter((r) => USER_FILTER_FIELDS.some((f) => String(r[f] ?? '').toLowerCase().includes(q))) : rows;
        return {
            loading: this.sections.some((s) => s.loading),
            error: this.sections.find((s) => s.error)?.error ?? '',
            rows: shown,
            isEmpty: !rows.length,
            noMatch: !!rows.length && !shown.length,
            hasRows: !!shown.length,
        };
    }

    get noticeClass() {
        return `slds-notify slds-notify_alert slds-alert_${this.notice?.variant} slds-m-bottom_medium`;
    }

    handleFilter(event) {
        this.patch(event.target.dataset.api, { filter: event.detail.value ?? '' });
    }

    handleUsersFilter(event) {
        this.usersFilter = event.detail.value ?? '';
    }

    handleUsersRetry() {
        OBJECTS.forEach((o) => this.load(o.apiName));
    }

    handleRetry(event) {
        this.load(event.target.dataset.api);
    }

    dismissNotice() {
        this.notice = null;
    }

    async handleAddShare(event) {
        const apiName = event.target.dataset.api;
        const result = await AddShareModal.open({
            size: 'small',
            label: 'Add Share',
            objectApiName: apiName,
            saveHandler: (parentId, userId, access) =>
                addShareApex({ objectApiName: apiName, parentId, userOrGroupId: userId, shareAccess: access }),
        });
        if (result === 'saved') {
            this.notice = { variant: 'success', message: 'Share added.' };
            this.load(apiName);
        }
    }

    async handleRowAction(event) {
        const { row } = event.detail;
        const apiName = row.objectApiName ?? event.target.dataset.api;
        if (event.detail.action.name === 'edit') {
            const result = await EditShareModal.open({
                size: 'small',
                label: 'Edit share',
                recordName: row.parentName,
                personName: row.userOrGroupName,
                currentAccess: row.accessLevel,
                saveHandler: (access) => updateShareApex({ objectApiName: apiName, shareId: row.id, shareAccess: access }),
            });
            if (result === 'saved') {
                this.notice = { variant: 'success', message: `Updated ${row.userOrGroupName}'s access to ${row.parentName}.` };
                this.load(apiName);
            }
            return;
        }
        if (event.detail.action.name !== 'remove') return;
        const result = await RemoveShareModal.open({
            size: 'small',
            label: 'Remove share',
            recordName: row.parentName,
            personName: row.userOrGroupName,
        });
        if (result !== 'confirm') return;
        try {
            await removeShareApex({ objectApiName: apiName, shareId: row.id });
            this.notice = { variant: 'success', message: `Removed ${row.userOrGroupName}'s access to ${row.parentName}.` };
        } catch (e) {
            this.notice = { variant: 'error', message: e?.body?.message || e?.message || 'Unable to remove share.' };
        }
        this.load(apiName);
    }
}

