import { LightningElement } from 'lwc';
import getSharingInfo from '@salesforce/apex/ObjectSharingController.getSharingInfo';
import addShareApex from '@salesforce/apex/ObjectSharingController.addShare';
import removeShareApex from '@salesforce/apex/ObjectSharingController.removeShare';
import AddShareModal from 'c/addShareModal';
import RemoveShareModal from 'c/removeShareModal';

const OBJECTS = [
    { apiName: 'StnryAssetEnvrSrc', label: 'Stationary Asset Environmental Source' },
    { apiName: 'VehicleAssetEmssnSrc', label: 'Vehicle Asset Emissions Source' },
];

// Only manually-created shares can be removed; owner/rule/team shares are system-managed.
function getRowActions(row, doneCallback) {
    doneCallback(row.rowCause === 'Manual' ? [{ label: 'Remove', name: 'remove' }] : []);
}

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

export default class ObjectSharingViewer extends LightningElement {
    columns = COLUMNS;
    notice = null;
    sections = OBJECTS.map((o) => ({ ...o, loading: true, error: '', data: null }));

    connectedCallback() {
        OBJECTS.forEach((o) => this.load(o.apiName));
    }

    async load(apiName) {
        this.patch(apiName, { loading: true, error: '' });
        try {
            this.patch(apiName, { loading: false, data: await getSharingInfo({ objectApiName: apiName }) });
        } catch (e) {
            this.patch(apiName, { loading: false, error: e?.body?.message || e?.message || 'Unable to load sharing data.' });
        }
    }

    patch(apiName, changes) {
        this.sections = this.sections.map((s) => (s.apiName === apiName ? { ...s, ...changes } : s));
    }

    // Template can't evaluate expressions, so derive view flags here.
    get tabs() {
        return this.sections.map((s) => ({
            ...s,
            internal: s.data?.internalSharingModel,
            external: s.data?.externalSharingModel,
            shares: (s.data?.shares ?? []).map((r) => ({ ...r, parentUrl: `/${r.parentId}` })),
            showContent: !s.loading && !s.error && !!s.data,
            isEmpty: !s.data?.shares?.length,
        }));
    }

    get noticeClass() {
        return `slds-notify slds-notify_alert slds-alert_${this.notice?.variant} slds-m-bottom_medium`;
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
        if (event.detail.action.name !== 'remove') return;
        const { row } = event.detail;
        const apiName = event.target.dataset.api;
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

